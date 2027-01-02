interface MockFailure {
  status: number;
  code: ApiError["code"];
  resetAt?: string;
  retryAfterSec?: number;
}

export type SyncWordEvent = Extract<SyncEventInput, { type: "word_seen" | "word_tapped" | "word_marked" }>;

// Sahte sunucunun senkron belleği: işlenen olay id'leri, kelime başına olay günlüğü ve birleşmiş kayıtlar.
export interface SyncServerState {
  eventIds: Set<string>;
  wordLogs: Map<string, SyncWordEvent[]>;
  words: Map<string, { word: UserWord; changedAt: number }>;
  chapters: Map<string, { row: ChapterProgress; changedAt: number }>;
  lastTick: number;
}

function emptySyncState(): SyncServerState {
  return { eventIds: new Set(), wordLogs: new Map(), words: new Map(), chapters: new Map(), lastTick: 0 };
}

type LanguagesVariant = "single" | "multi";

export const mockState = {
  delayMs: Number(process.env.EXPO_PUBLIC_MOCK_DELAY_MS ?? 0),
  languagesVariant: (process.env.EXPO_PUBLIC_MOCK_LANGUAGES === "multi"
    ? "multi"
    : "single") as LanguagesVariant,
  failures: [] as MockFailure[],
  accessTokens: new Set<string>(),
  refreshTokens: new Set<string>(),
  tokenCounter: 0,
  profile: null as UserProfile | null,
  following: new Set<string>(),
  notifyCategories: new Set<string>(),
  levelSuggestion: (process.env.EXPO_PUBLIC_MOCK_LEVEL_SUGGESTION ?? "none") as "up" | "down" | "none",
  sync: emptySyncState(),
  quizzes: new Map<string, { questions: readonly (readonly [string, string, readonly string[], number])[]; submitted: boolean }>(),
};

// Sıradaki isteği verilen hatayla yanıtlar (401, 403 FORBIDDEN_PLAN, 429 QUOTA_EXCEEDED, 503 vb.).
export function failNext(failure: MockFailure): void {
  mockState.failures.push(failure);
}

// Verilmiş access token'ları geçersiz yapar; sıradaki istek 401 alır ve refresh akışı çalışır.
export function expireMockAccessTokens(): void {
  mockState.accessTokens.clear();
}

export function resetMock(): void {
  mockState.delayMs = Number(process.env.EXPO_PUBLIC_MOCK_DELAY_MS ?? 0);
  mockState.failures = [];
  mockState.accessTokens.clear();
  mockState.refreshTokens.clear();
  mockState.tokenCounter = 0;
  mockState.profile = null;
  mockState.following = new Set();
  mockState.notifyCategories = new Set();
  mockState.levelSuggestion = (process.env.EXPO_PUBLIC_MOCK_LEVEL_SUGGESTION ?? "none") as "up" | "down" | "none";
  mockState.quizzes = new Map();
  mockState.sync = emptySyncState();
}
