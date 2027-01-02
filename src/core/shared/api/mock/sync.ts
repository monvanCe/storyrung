import { mockState, type SyncWordEvent } from "./controls";

const KNOWN_AFTER = 5;
const PAGE_SIZE = 100;
const MAX_EVENTS = 500;

type WordEvent = SyncWordEvent;

function tick(): number {
  const state = mockState.sync;
  state.lastTick = Math.max(Date.now(), state.lastTick + 1);
  return state.lastTick;
}

function byTime(a: { occurredAt: string; id: string }, b: { occurredAt: string; id: string }): number {
  return a.occurredAt.localeCompare(b.occurredAt) || a.id.localeCompare(b.id);
}

// Sunucunun kuralı: olaylar occurredAt sırasıyla işlenir (sayaçlar toplanır, elle seçilen durum otomatik kurallardan üstündür,
// iki elle seçimden en son occurredAt kazanır). Cihazlardan gelen sıra farkı sonucu değiştirmez.
export function replayWord(language: LanguageCode, log: WordEvent[]): UserWord {
  const events = [...log].sort(byTime);
  const first = events[0];
  const word: UserWord = {
    language,
    unitId: first.payload.unitId,
    unitType: first.payload.unitType,
    text: first.payload.unitId,
    status: "new",
    encounters: 0,
    taps: 0,
    manuallySet: false,
    firstSeenAt: first.occurredAt,
    lastSeenAt: first.occurredAt,
    updatedAt: first.occurredAt,
  };
  for (const event of events) {
    word.lastSeenAt = event.occurredAt;
    word.updatedAt = event.occurredAt;
    if (event.type === "word_tapped") {
      word.taps += 1;
      word.encounters = 0;
      if (!word.manuallySet) word.status = "learning";
    } else if (event.type === "word_marked") {
      word.status = event.payload.status;
      word.manuallySet = true;
      word.encounters = event.payload.status === "known" ? KNOWN_AFTER : 0;
    } else {
      word.encounters = Math.min(word.encounters + 1, KNOWN_AFTER);
      if (!word.manuallySet && word.encounters >= KNOWN_AFTER) word.status = "known";
    }
  }
  return word;
}

function applyChapterEvent(event: SyncEventInput, changedAt: number): void {
  const state = mockState.sync;
  if (!("chapterId" in event.payload)) return;
  const chapterId = event.payload.chapterId;
  const current = state.chapters.get(chapterId)?.row ?? {
    chapterId,
    startedAt: event.occurredAt,
    finishedAt: null,
    lastSentenceId: null,
    tapCount: 0,
    newWordTapCount: 0,
    questionsCorrect: null,
    questionsTotal: null,
    updatedAt: event.occurredAt,
  };
  const row = { ...current, updatedAt: event.occurredAt > current.updatedAt ? event.occurredAt : current.updatedAt };
  if (event.type === "chapter_started" && event.occurredAt < row.startedAt) row.startedAt = event.occurredAt;
  if (event.type === "chapter_progress") row.lastSentenceId = event.payload.lastSentenceId;
  if (event.type === "chapter_finished") {
    row.finishedAt = row.finishedAt ?? event.occurredAt;
    row.tapCount = Math.max(row.tapCount, event.payload.tapCount);
    row.newWordTapCount = Math.max(row.newWordTapCount, event.payload.newWordTapCount);
  }
  if (event.type === "questions_answered") row.questionsTotal = event.payload.answers.length;
  if (event.type === "word_seen" || event.type === "word_tapped") return;
  state.chapters.set(chapterId, { row, changedAt });
}

function isValid(event: unknown): event is SyncEventInput {
  const candidate = event as Partial<SyncEventInput> | null;
  return (
    typeof candidate?.id === "string" &&
    typeof candidate.occurredAt === "string" &&
    typeof candidate.type === "string" &&
    typeof candidate.payload === "object" &&
    candidate.payload !== null
  );
}

// 413: 500'den fazla olay. Aynı id ikinci kez gelirse `duplicates`'a yazılır, sayılmaz (idempotency).
export function postSyncEvents(body: Partial<SyncEventsRequest> | null): SyncAck | "VALIDATION" | "TOO_LARGE" {
  if (!Array.isArray(body?.events)) return "VALIDATION";
  if (body.events.length > MAX_EVENTS) return "TOO_LARGE";
  const state = mockState.sync;
  const language = mockState.profile?.targetLanguage ?? "en";
  const ack: SyncAck = { accepted: [], duplicates: [], rejected: [], serverTime: "" };
  const touched = new Set<string>();
  const changedAt = tick();
  for (const event of body.events as unknown[]) {
    if (!isValid(event)) {
      ack.rejected.push({ id: String((event as { id?: unknown } | null)?.id ?? ""), code: "VALIDATION" });
      continue;
    }
    if (state.eventIds.has(event.id)) {
      ack.duplicates.push(event.id);
      continue;
    }
    state.eventIds.add(event.id);
    ack.accepted.push(event.id);
    if (event.type === "word_seen" || event.type === "word_tapped" || event.type === "word_marked") {
      const key = `${language}:${event.payload.unitId}`;
      state.wordLogs.set(key, [...(state.wordLogs.get(key) ?? []), event]);
      touched.add(key);
    } else {
      applyChapterEvent(event, changedAt);
    }
  }
  touched.forEach((key) => state.words.set(key, { word: replayWord(language, state.wordLogs.get(key) ?? []), changedAt }));
  ack.serverTime = new Date(tick()).toISOString();
  return ack;
}

export function getSyncChanges(since: string | null): SyncChanges | "VALIDATION" {
  const sinceMs = since === null ? 0 : Date.parse(since);
  if (Number.isNaN(sinceMs)) return "VALIDATION";
  const state = mockState.sync;
  const changed = [
    ...[...state.words.values()].map((entry) => ({ kind: "word" as const, changedAt: entry.changedAt, word: entry.word })),
    ...[...state.chapters.values()].map((entry) => ({ kind: "chapter" as const, changedAt: entry.changedAt, row: entry.row })),
  ]
    .filter((entry) => entry.changedAt > sinceMs)
    .sort((a, b) => a.changedAt - b.changedAt);
  const page = changed.slice(0, PAGE_SIZE);
  const hasMore = changed.length > page.length;
  return {
    userWords: page.flatMap((entry) => (entry.kind === "word" ? [entry.word] : [])),
    chapterProgress: page.flatMap((entry) => (entry.kind === "chapter" ? [entry.row] : [])),
    bookProgress: [],
    profile: null,
    entitlement: null,
    serverTime: new Date(hasMore ? page[page.length - 1].changedAt : tick()).toISOString(),
    hasMore,
  };
}
