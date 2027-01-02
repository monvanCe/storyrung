interface ApiError {
  code: "VALIDATION" | "UNAUTHORIZED" | "FORBIDDEN" | "FORBIDDEN_PLAN" | "NOT_PUBLISHED"
      | "NOT_FOUND" | "IDENTITY_IN_USE" | "CONFLICT" | "MODERATION_REJECTED"
      | "UPGRADE_REQUIRED" | "QUOTA_EXCEEDED" | "RATE_LIMITED" | "INTERNAL" | "UNAVAILABLE";
  message: string;              // geliştirici için; kullanıcıya gösterilmez
  resetAt?: string;             // QUOTA_EXCEEDED
  details?: Record<string, unknown>;
}

interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

interface AppConfig {
  minAppVersion: string;
  knownAfterEncounters: number;          // 5
  quotas: { free: QuotaLimits; premium: QuotaLimits };
  lifetimeTrialStories: number;          // free tadımlık hakkı, 0 ise yok
  features: { tts: boolean; classics: boolean; characterChat: boolean; pasteText: boolean };
  defaultLanguages: { native: LanguageCode; target: LanguageCode; ui: LanguageCode };
  vocabularyByLevel: Record<CefrLevel, number>; // ara tahmin kartı için seviye başına tahmini kelime sayısı
  supportEmail: string;                  // destek adresi
  privacyPolicyUrl: string;
  termsUrl: string;
}

interface LanguageOption {
  code: LanguageCode;                    // "tr"
  name: string;                          // kendi dilinde adı: "Türkçe", "English"
  flagEmoji: string | null;
  script: string;                        // ISO 15924 yazı sistemi: "Latn", "Cyrl", "Arab", "Hans", "Jpan"
  direction: "ltr" | "rtl";              // okuma yönü; Arapça ve İbranice "rtl"
}

interface LanguagesResponse {
  native: LanguageOption[];              // seçilebilir ana diller (v1: tek eleman)
  target: LanguageOption[];              // seçilebilir hedef diller (v1: tek eleman)
  ui: LanguageOption[];                  // arayüz dilleri (v1: tr, en)
  pairs: { native: LanguageCode; target: LanguageCode }[];   // izin verilen ana dil / hedef dil eşleşmeleri
}

interface QuotaLimits {
  personalStoriesPerDay: number;
  activePersonalSeries: number;
  easierRewritesPerDay: number;
}

interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: { id: string; isAnonymous: boolean; linkedProviders: AuthProvider[] };
}

interface MeResponse {
  profile: UserProfile;
  entitlement: Entitlement;
  quota: QuotaStatus;
  linkedProviders: AuthProvider[];
  stats: UserStats;                      // Profil, WordMap ve Writing'deki sayılar; hedef dil için
}

interface UserStats {
  booksFinished: number;
  knownWords: number;
  learningWords: number;
  newWordsThisWeek: number;
  readingMinutes: number;
  lastBookKnownRatio: number | null;     // 0–1
}

interface QuotaStatus {
  day: string;                           // kullanıcının yerel günü
  personalStoriesLeft: number;
  easierRewritesLeft: number;
  activePersonalSeries: number;
  lifetimeTrialStoriesLeft: number;
  resetAt: string;
}

interface PlacementSentence {
  id: string;
  text: string;                          // hedef dilde kısa cümle
  items: PlacementItem[];                // bu cümlede dokunulabilen ve sayılan hedef kelimeler
}

interface PlacementItem {
  lemmaId: string;
  text: string;                          // kelimenin cümlede geçtiği hali
  level: CefrLevel;
  start: number;                         // PlacementSentence.text içinde başlangıç (UTF-16)
  end: number;                           // bitiş (hariç)
}

interface PlacementResult {
  level: CefrLevel;
  seededKnownCount: number;              // "biliyorum" olarak işaretlenen kelime sayısı
  estimatedKnownWords: number;           // "~1.400 kelime"
}

interface StorySummary {
  id: string;
  owner: ContentOwner;
  seriesId: string | null;
  title: string;
  genre: Genre;
  level: CefrLevel;
  length: StoryLength;
  categoryIds: string[];
  source: "ai" | "public_domain_adapted";
  chapterCount: number;
  coverSeed: string;
  readingMinutes?: number;               // tek bölümlük hikayenin tahmini okuma süresi (dk)
}

interface SeriesSummary {
  id: string;
  owner: ContentOwner;
  title: string;
  genre: Genre;
  categoryIds: string[];
  level: CefrLevel;
  chapterCount: number;
  status: "active" | "paused" | "finished";
  coverSeed: string;
  nextChapterAt: string | null;
}

interface LibraryItem {
  kind: "story" | "series";
  story: StorySummary | null;
  series: SeriesSummary | null;
  knownRatio: number;                    // 0–1, bu kullanıcı için tahmini bilinen kelime oranı
  progress: { chaptersFinished: number; lastChapterId: string | null } | null;
}

interface RecommendationItem {
  reason: "continue" | "daily_chapter" | "recurring_words" | "new_for_level";
  item: LibraryItem;
  chapterId: string | null;              // doğrudan açılacak bölüm
}

interface ChapterSummary {
  id: string;
  index: number;
  title: string;
  wordCount: number;
  publishedAt: string;
  isPublished: boolean;
  hasEasier: boolean;                    // kolay sürüm hazır mı
}

interface CategoryDetail {
  category: Category;
  featured: LibraryItem[];               // kategori başında öne çıkanlar (en fazla 5)
  items: Page<LibraryItem>;              // ilk sayfa; sonrakiler GET /v1/library?categoryId= ile
}

interface StoryDetail {
  story: StorySummary;
  chapters: ChapterSummary[];
}

interface SeriesDetail {
  series: SeriesSummary;
  characters: StoryCharacter[];
  premise: string;
  chapters: ChapterSummary[];
  following: boolean;
}

interface JobAccepted {
  jobId: string;
}

interface JobStatus {
  id: string;
  kind: "personal_story" | "series_chapter" | "easier_rewrite";
  status: "queued" | "planning" | "writing" | "checking" | "glossing" | "done" | "failed" | "rejected";
  progress: number;                      // 0–1, Writing ekranındaki animasyon için
  storyId: string | null;
  seriesId: string | null;
  chapterId: string | null;              // done olunca
  error: ApiError | null;                // failed / rejected
}

interface WordDetail {
  unit: {
    id: string;
    type: UnitType;
    text: string;                        // "run" ya da "give up"
    pos: string | null;
    cefr: string | null;
    language: LanguageCode;              // kelimenin dili
    baseGloss: string;                   // genel anlam, kullanıcının ana dilinde
    glossLanguage: LanguageCode;
    forms: string[];                     // çekimler; ifadede boş
  };
  userWord: UserWord | null;
  recentSentences: { chapterId: string; sentenceId: string; text: string; meaning: string }[];
  nextOccurrence: {
    chapterId: string;
    chapterIndex: number;
    chapterTitle: string;
    storyTitle: string;
    teaser: string | null;
  } | null;
}

interface UserWordListItem {
  unitId: string;
  unitType: UnitType;
  text: string;
  status: WordStatus;
  encounters: number;
  lastSeenAt: string;
}

interface LevelStatus {
  level: CefrLevel;
  language: LanguageCode;                // seviyenin ait olduğu hedef dil
  booksEquivalent: number;               // kısa kitap = 1, uzun kitabın yarısı = 1
  newWordTapRate: number;                // son okumalarda yeni kelime dokunma oranı
  suggestion: "up" | "down" | "none";
  targetLevel: CefrLevel | null;
}

interface QuizView {
  id: string;
  targetLevel: CefrLevel;
  items: { lemmaId: string; prompt: string; options: string[] }[];   // prompt hedef dilde, şıklar ana dilde; doğru cevap gönderilmez
}

interface QuizResult {
  score: number;
  total: number;
  passed: boolean;
  correct: { lemmaId: string; answerIndex: number }[];
}

interface LevelChangeResult {
  profile: UserProfile;
  entry: LevelHistoryEntry;
}

interface SyncAck {
  accepted: string[];                    // işlenen olay id'leri
  duplicates: string[];                  // daha önce işlenmiş, yine başarılı sayılır
  rejected: { id: string; code: "VALIDATION" | "NOT_FOUND" }[];
  serverTime: string;
}

interface SyncChanges {
  userWords: UserWord[];
  chapterProgress: ChapterProgress[];
  bookProgress: BookProgress[];
  profile: UserProfile | null;           // değiştiyse
  entitlement: Entitlement | null;       // değiştiyse
  serverTime: string;                    // bir sonraki since
  hasMore: boolean;
}
