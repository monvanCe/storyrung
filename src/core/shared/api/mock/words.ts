import { buildCatalogChapter } from "./catalog";
import { keyWordDetails } from "./onboarding";
import { vocabulary, type VocabularyEntry } from "./vocabulary-data";

// GET /words/:unitId ve GET /me/words. Tablo: vocabulary-data.ts (WordMap panosundaki örnekler başta).
const CARD_CHAPTER_ID = "mock-series-gull-ch4";
const NEXT_CHAPTER = { chapterId: "mock-series-gull-ch5", chapterIndex: 5, chapterTitle: "The Empty Boat", storyTitle: "The Keeper of Gull Rock" };
const TEASERS: Record<string, string> = { "u-flickered": "Sonraki bölümde, Pip'in gözlerinde bir ışık…" };

export function findEntry(unitId: string): VocabularyEntry | null {
  const listed = vocabulary.find((entry) => entry.unitId === unitId);
  if (listed) return listed;
  const key = keyWordDetails[unitId];
  return key ? { unitId, unitType: key.type, text: key.text, pos: key.pos, baseGloss: "", status: "new", encounters: 0, forms: [] } : null;
}

function seenSentences(unitId: string): WordDetail["recentSentences"] {
  const chapter = buildCatalogChapter(CARD_CHAPTER_ID, "tr");
  if (!chapter) return [];
  return chapter.paragraphs
    .flatMap((paragraph) => paragraph.sentences)
    .filter((sentence) => sentence.tokens.some((token) => token.unitId === unitId))
    .map((sentence) => {
      const gloss = chapter.glosses.find((item) => item.sentenceId === sentence.id && item.unitId === unitId);
      return { chapterId: chapter.id, sentenceId: sentence.id, text: sentence.text, meaning: gloss?.meaning ?? "" };
    });
}

export function getWordDetail(unitId: string): WordDetail | null {
  const entry = findEntry(unitId);
  if (!entry) return null;
  const now = new Date().toISOString();
  return {
    unit: {
      id: entry.unitId,
      type: entry.unitType,
      text: entry.text,
      pos: entry.pos,
      cefr: "A2",
      language: "en",
      baseGloss: entry.baseGloss,
      glossLanguage: "tr",
      forms: entry.forms,
    },
    userWord: {
      language: "en",
      unitId: entry.unitId,
      unitType: entry.unitType,
      text: entry.text,
      status: entry.status,
      encounters: entry.encounters,
      taps: entry.status === "new" ? 0 : 1,
      manuallySet: false,
      firstSeenAt: now,
      lastSeenAt: now,
      updatedAt: now,
    },
    recentSentences: seenSentences(entry.unitId),
    nextOccurrence: entry.status === "known" ? null : { ...NEXT_CHAPTER, teaser: TEASERS[entry.unitId] ?? null },
  };
}

export function listMyWords(query: URLSearchParams): Page<UserWordListItem> {
  const status = query.get("status");
  const limit = Math.min(50, Math.max(1, Number(query.get("limit") ?? 20)));
  const start = Number(query.get("cursor") ?? 0);
  const all = vocabulary.filter((entry) => !status || entry.status === status);
  const now = new Date().toISOString();
  const items = all.slice(start, start + limit).map((entry) => ({
    unitId: entry.unitId,
    unitType: entry.unitType,
    text: entry.text,
    status: entry.status,
    encounters: entry.encounters,
    lastSeenAt: now,
  }));
  return { items, nextCursor: start + limit < all.length ? String(start + limit) : null };
}
