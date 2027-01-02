import { buildChapter } from "./chapter-builder";
import { dictionary, shortParagraphs, buildStoryDetail, MOCK_STORY_ID } from "./story-lantern";
import { mockState } from "./controls";
import { buildKeyChapter, FIRST_STORY_ID } from "./onboarding";

// Mock kütüphane: panolardaki örnek içerik. Gerçek metin yalnızca örnek bölümlerde vardır; her kartın
// bölümleri aynı örnek metinden üretilir (`<id>-ch<n>`), böylece her kart okunabilir.

const text = (tr: string, en: string): LocalizedText => ({ tr, en });

// Mock bölümlerin metni kısa; sunucunun bildirdiği kelime sayısı gerçek bir bölümü (yaklaşık 9 dk) temsil eder.
const CHAPTER_WORDS = 1080;

interface Entry {
  id: string;
  title: string;
  genre: Genre;
  level: CefrLevel;
  categories: string[];
  seed: string; // kapak rengini belirler (cihazdaki coverSeed kuralı)
  known: number; // bilinen kelime oranı
  chapters: number; // 1 ise tek bölümlük hikaye; serilerde toplam planlanan
  published?: number; // serilerde yayımlanmış bölüm
  minutes?: number; // tek bölümlük hikayenin okuma süresi
  finished?: number; // kullanıcının bitirdiği bölüm; tanımsızsa kitaplığında değil
  chapterTitles?: string[];
  characters?: StoryCharacter[];
  premise?: string;
  series?: boolean;
}

const entries: Entry[] = [
  { id: "mock-story-clockmaker", title: "The Clockmaker’s Note", genre: "mystery", level: "A2", categories: ["cat-mystery", "cat-short"], seed: "clock-4", known: 0.97, chapters: 1, minutes: 9 },
  { id: "mock-series-river", title: "A River Called Home", genre: "adventure", level: "A2", categories: ["cat-adventure"], seed: "river-0", known: 0.96, chapters: 7, published: 2, series: true },
  { id: "mock-series-footprints", title: "Footprints in the Snow", genre: "mystery", level: "A2", categories: ["cat-mystery"], seed: "foot-6", known: 0.95, chapters: 6, published: 2, series: true },
  { id: "mock-story-tea", title: "Two Cups of Tea", genre: "slice_of_life", level: "A2", categories: ["cat-daily", "cat-short"], seed: "tea-3", known: 0.94, chapters: 1, minutes: 5 },
  { id: "mock-story-clouds", title: "Above the Clouds", genre: "adventure", level: "A2", categories: ["cat-adventure", "cat-short"], seed: "clouds-5", known: 0.95, chapters: 1, minutes: 8 },
  { id: "mock-series-europa", title: "Signal from Europa", genre: "sci_fi", level: "A2", categories: ["cat-scifi"], seed: "europa-1", known: 0.97, chapters: 8, published: 3, series: true },
  {
    id: "mock-series-gull",
    title: "The Keeper of Gull Rock",
    genre: "mystery",
    level: "A2",
    categories: ["cat-mystery"],
    seed: "gull-0",
    known: 0.97,
    chapters: 8,
    published: 5,
    finished: 3,
    series: true,
    chapterTitles: ["The Dark Light", "Pip Can Talk", "Marks on the Rocks", "The Lantern", "The Empty Boat"],
    characters: [{ name: "Mira ve martı Pip", role: "main", traits: "curious, brave" }],
    premise: "One night the lighthouse light goes out and her grandfather’s boat is gone. Mira follows the strange marks on the island.",
  },
  { id: "mock-series-mars", title: "Letters from Mars", genre: "sci_fi", level: "A2", categories: ["cat-scifi"], seed: "mars-1", known: 0.96, chapters: 6, published: 3, finished: 1, series: true },
  { id: "mock-story-bakery", title: "The Quiet Bakery", genre: "slice_of_life", level: "A2", categories: ["cat-daily", "cat-short"], seed: "bakery-1", known: 0.97, chapters: 1, minutes: 6, finished: 1 },
  { id: "mock-story-fog", title: "Fog over Harrow Lane", genre: "mystery", level: "A1", categories: ["cat-mystery"], seed: "fog-3", known: 0.96, chapters: 1, minutes: 12, finished: 1 },
  { id: "mock-story-map", title: "A Map of Small Things", genre: "slice_of_life", level: "A2", categories: ["cat-short"], seed: "map-1", known: 0.95, chapters: 1, minutes: 7, finished: 0 },
  { id: "mock-story-train", title: "The Last Train North", genre: "adventure", level: "A1", categories: ["cat-adventure"], seed: "train-2", known: 0.95, chapters: 1, minutes: 11, finished: 1 },
  { id: "mock-story-lisbon", title: "Lost in Lisbon", genre: "adventure", level: "A2", categories: ["cat-travel"], seed: "lisbon-3", known: 0.97, chapters: 1, minutes: 9 },
  { id: "mock-story-ferry", title: "The Night Ferry", genre: "adventure", level: "A2", categories: ["cat-travel"], seed: "ferry-5", known: 0.96, chapters: 1, minutes: 10 },
];

// Kitaplığım "Hepsi" sırası (son etkinliğe göre).
const myOrder = ["mock-series-gull", "mock-series-mars", "mock-story-bakery", "mock-story-fog", "mock-story-map", "mock-story-train"];

// Kategori içinde gösterim sırası (öne çıkanlar ilk üçtür).
const categoryOrder: Record<string, string[]> = {
  "cat-mystery": ["mock-series-gull", "mock-story-fog", "mock-story-clockmaker", "mock-series-footprints"],
  "cat-adventure": ["mock-story-train", "mock-series-river", "mock-story-clouds"],
  "cat-short": ["mock-story-bakery", "mock-story-map", "mock-story-tea", "mock-story-clockmaker", "mock-story-clouds"],
  "cat-travel": ["mock-story-lisbon", "mock-story-ferry"],
};

const baseCategories: Omit<Category, "notifyRequested">[] = [
  { id: "cat-short", slug: "short-reads", kind: "collection", title: text("Kısa okumalar", "Short reads"), description: text("10 dakikadan kısa, tek oturuşta biten hikayeler.", "Stories under 10 minutes, finished in one sitting."), language: "en", genre: null, levels: ["A1", "A2"], itemCount: 31, storyCount: 31, seriesCount: 0, coverSeed: "short", order: 1, isComingSoon: false },
  { id: "cat-mystery", slug: "mystery", kind: "genre", title: text("Gizem", "Mystery"), description: text("Kayıp tekneler, tuhaf işaretler ve çözülmeyi bekleyen sırlar.", "Lost boats, strange marks and secrets waiting to be solved."), language: "en", genre: "mystery", levels: ["A1", "A2", "B1"], itemCount: 30, storyCount: 24, seriesCount: 6, coverSeed: "mystery", order: 2, isComingSoon: false },
  { id: "cat-adventure", slug: "adventure", kind: "genre", title: text("Macera", "Adventure"), description: text("Dağlar, trenler, haritalar ve bir sonraki köşede bekleyen yol.", "Mountains, trains, maps and the road waiting around the next corner."), language: "en", genre: "adventure", levels: ["A1", "A2"], itemCount: 22, storyCount: 18, seriesCount: 4, coverSeed: "adventure", order: 3, isComingSoon: false },
  { id: "cat-classics", slug: "british-classics", kind: "collection", title: text("Klasikler", "Classics"), description: text("Büyük eserlerin A1–B2 seviyelerine uyarlanmış halleri. Yalnızca telif süresi dolmuş eserler.", "Great works adapted to A1–B2 levels. Only works out of copyright."), language: "en", genre: null, levels: [], itemCount: 0, storyCount: 0, seriesCount: 0, coverSeed: "classics", order: 4, isComingSoon: true },
  { id: "cat-scifi", slug: "sci-fi", kind: "genre", title: text("Bilim kurgu", "Sci-fi"), description: text("Uzak gezegenlerden gelen mektuplar ve sessiz sinyaller.", "Letters from distant planets and quiet signals."), language: "en", genre: "sci_fi", levels: ["A2"], itemCount: 9, storyCount: 5, seriesCount: 4, coverSeed: "scifi", order: 5, isComingSoon: false },
  { id: "cat-daily", slug: "slice-of-life", kind: "genre", title: text("Günlük hayat", "Slice of life"), description: text("Fırınlar, çaylar ve sıradan günlerin küçük sürprizleri.", "Bakeries, tea and the small surprises of ordinary days."), language: "en", genre: "slice_of_life", levels: ["A2"], itemCount: 14, storyCount: 14, seriesCount: 0, coverSeed: "daily", order: 6, isComingSoon: false },
  { id: "cat-travel", slug: "travel", kind: "collection", title: text("Seyahat", "Travel"), description: text("Havaalanında, otelde, yolda: gezerken işe yarayan hikayeler.", "At the airport, in a hotel, on the road: stories that help when you travel."), language: "en", genre: null, levels: ["A2"], itemCount: 12, storyCount: 12, seriesCount: 0, coverSeed: "travel", order: 7, isComingSoon: false },
];

function toItem(entry: Entry): LibraryItem {
  const progress =
    entry.finished === undefined
      ? null
      : { chaptersFinished: entry.finished, lastChapterId: `${entry.id}-ch${Math.min(entry.finished + 1, entry.chapters)}` };
  if (entry.series) {
    return {
      kind: "series",
      story: null,
      series: {
        id: entry.id,
        owner: "library",
        title: entry.title,
        genre: entry.genre,
        categoryIds: entry.categories,
        level: entry.level,
        chapterCount: entry.chapters,
        status: "active",
        coverSeed: entry.seed,
        nextChapterAt: new Date(Date.now() + 86_400_000).toISOString(),
      },
      knownRatio: entry.known,
      progress,
    };
  }
  return {
    kind: "story",
    story: {
      id: entry.id,
      owner: "library",
      seriesId: null,
      title: entry.title,
      genre: entry.genre,
      level: entry.level,
      length: (entry.minutes ?? 0) >= 10 ? "medium" : "short",
      categoryIds: entry.categories,
      source: "ai",
      chapterCount: entry.chapters,
      coverSeed: entry.seed,
      readingMinutes: entry.minutes,
    },
    series: null,
    knownRatio: entry.known,
    progress,
  };
}

const byId = (id: string) => entries.find((entry) => entry.id === id)!;
const itemOf = (id: string) => toItem(byId(id));
const mineIds = () => myOrder;

function currentCategories(): Category[] {
  return baseCategories.map((category) => ({
    ...category,
    notifyRequested: mockState.notifyCategories.has(category.id),
  }));
}

export function listCategories(): Category[] {
  return currentCategories();
}

export function listLibrary(query: URLSearchParams): Page<LibraryItem> {
  const categoryId = query.get("categoryId");
  const level = query.get("level");
  const genre = query.get("genre");
  const kind = query.get("kind");
  const q = query.get("q")?.toLocaleLowerCase("en");
  const ordered = categoryId
    ? (categoryOrder[categoryId] ?? []).map(byId)
    : entries;
  const filtered = ordered.filter(
    (entry) =>
      (!level || entry.level === level) &&
      (!genre || entry.genre === genre) &&
      (!kind || (kind === "series") === !!entry.series) &&
      (!q || entry.title.toLocaleLowerCase("en").includes(q)),
  );
  return { items: filtered.map(toItem), nextCursor: null };
}

// Kitaplığım: ilerleme sunucuda senkrondan bilinir (M8); mock panodaki örnek durumu taşır.
export function listMyLibrary(filter: string): Page<LibraryItem> {
  const mine = mineIds().map(itemOf);
  const done = (item: LibraryItem) =>
    (item.progress?.chaptersFinished ?? 0) >= (item.story ?? item.series)!.chapterCount;
  const pick: Record<string, LibraryItem[]> = {
    in_progress: mine.filter((item) => !done(item)),
    finished: mine.filter(done),
    all: mine,
    personal: [],
    following: [...mockState.following].map(itemOf).filter(Boolean),
  };
  return { items: pick[filter] ?? [], nextCursor: null };
}

export function getCategoryDetail(id: string): CategoryDetail | null {
  const category = currentCategories().find((item) => item.id === id);
  if (!category) return null;
  const ids = categoryOrder[id] ?? [];
  const list = ids.map(itemOf);
  return {
    category,
    featured: category.isComingSoon ? [] : list.slice(0, 3),
    items: { items: list, nextCursor: null },
  };
}

export function getRecommendations(): RecommendationItem[] {
  const more = ["mock-series-footprints", "mock-story-tea", "mock-series-river"].map(itemOf);
  return [
    { reason: "continue", item: itemOf("mock-series-gull"), chapterId: "mock-series-gull-ch4" },
    { reason: "daily_chapter", item: itemOf("mock-series-mars"), chapterId: "mock-series-mars-ch3" },
    ...more.map((item): RecommendationItem => ({ reason: "new_for_level", item, chapterId: null })),
  ];
}

function chapterTitle(entry: Entry, index: number): string {
  return entry.chapterTitles?.[index - 1] ?? (entry.chapters === 1 ? entry.title : `${entry.title} · ${index}`);
}

// Yayımlanmamış bölümün planlanan saati: yarın 08:00'den başlayıp günde bir bölüm.
function tomorrowMorning(offsetDays: number): string {
  const at = new Date();
  at.setDate(at.getDate() + 1 + offsetDays);
  at.setHours(8, 0, 0, 0);
  return at.toISOString();
}

function chapterSummaries(entry: Entry): ChapterSummary[] {
  const published = entry.series ? (entry.published ?? 0) : entry.chapters;
  return Array.from({ length: entry.chapters }, (_, index) => ({
    id: `${entry.id}-ch${index + 1}`,
    index: index + 1,
    title: index < published ? chapterTitle(entry, index + 1) : "",
    wordCount: CHAPTER_WORDS,
    publishedAt: index < published ? new Date(Date.UTC(2026, 11, 1 + index)).toISOString() : tomorrowMorning(index - published),
    isPublished: index < published,
    hasEasier: false,
  }));
}

export function getCatalogStoryDetail(id: string): StoryDetail | null {
  if (id === MOCK_STORY_ID) return buildStoryDetail();
  const entry = entries.find((item) => item.id === id);
  if (!entry) return null;
  const { story, series } = toItem(entry);
  const summary = story ?? {
    id,
    owner: "library" as const,
    seriesId: id,
    title: series!.title,
    genre: series!.genre,
    level: series!.level,
    length: "long" as const,
    categoryIds: series!.categoryIds,
    source: "ai" as const,
    chapterCount: series!.chapterCount,
    coverSeed: series!.coverSeed,
  };
  return { story: summary, chapters: chapterSummaries(entry) };
}

export function getSeriesDetail(id: string): SeriesDetail | null {
  const entry = entries.find((item) => item.id === id && item.series);
  if (!entry) return null;
  return {
    series: toItem(entry).series!,
    characters: entry.characters ?? [{ name: "Mira", role: "main", traits: "curious, brave" }],
    premise: entry.premise ?? "A girl on a lonely island follows strange signs and finds more than she was looking for.",
    chapters: chapterSummaries(entry),
    following: mockState.following.has(id),
  };
}

export function setFollowing(
  id: string,
  follow: boolean,
): { following: boolean; nextChapterAt: string | null } | null {
  const entry = entries.find((item) => item.id === id && item.series);
  if (!entry) return null;
  if (follow) mockState.following.add(id);
  else mockState.following.delete(id);
  return { following: follow, nextChapterAt: follow ? toItem(entry).series!.nextChapterAt : null };
}

// `<story|series id>-ch<n>` biçimindeki bölümleri örnek metinden üretir.
export function buildCatalogChapter(
  chapterId: string,
  glossLanguage: LanguageCode,
): Chapter | null {
  const match = chapterId.match(/^(mock-(?:story|series)-[a-z-]+)-ch(\d+)$/);
  if (!match) return null;
  const [, ownerId, number] = match;
  if (ownerId === FIRST_STORY_ID) return buildKeyChapter(chapterId, glossLanguage);
  const entry = entries.find((item) => item.id === ownerId);
  if (!entry) return null;
  return buildChapter({
    id: chapterId,
    storyId: ownerId,
    index: Number(number),
    title: chapterTitle(entry, Number(number)),
    level: entry.level,
    paragraphs: shortParagraphs,
    dictionary,
    newUnitIds: ["u-flickered", "u-shore"],
    glossLanguage,
    recurrenceHints: [{ unitId: "u-shore", nextChapterId: `${ownerId}-ch${Number(number) + 1}`, nextChapterIndex: Number(number) + 1 }],
    declaredWordCount: CHAPTER_WORDS,
  });
}

// Kolay sürüm: aynı örnek metin, kolay değişken olarak döner (gerçek sunucu sadeleştirilmiş metin üretir).
export function buildCatalogEasier(chapterId: string, glossLanguage: LanguageCode): Chapter | null {
  const standard = buildCatalogChapter(chapterId, glossLanguage);
  if (!standard) return null;
  return { ...standard, id: `${chapterId}-easier`, variant: "easier", parentChapterId: chapterId };
}

const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];
function nextLevel(level: CefrLevel, step: number): CefrLevel {
  return LEVELS[Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(level) + step))];
}

export function getLevelStatus(): LevelStatus {
  return {
    level: mockState.profile?.level ?? "A2",
    language: "en",
    booksEquivalent: mockState.levelSuggestion === "up" ? 5 : 3,
    newWordTapRate: 0.08,
    suggestion: mockState.levelSuggestion,
    targetLevel:
      mockState.levelSuggestion === "up"
        ? nextLevel(mockState.profile?.level ?? "A2", 1)
        : mockState.levelSuggestion === "down"
          ? nextLevel(mockState.profile?.level ?? "A2", -1)
          : null,
  };
}

export function getFirstStory(): { story: StorySummary; chapterId: string } {
  return {
    story: {
      id: FIRST_STORY_ID,
      owner: "library",
      seriesId: null,
      title: "The Key on the Beach",
      genre: "mystery",
      level: "A2",
      length: "short",
      categoryIds: [],
      source: "ai",
      chapterCount: 1,
      coverSeed: FIRST_STORY_ID,
    },
    chapterId: `${FIRST_STORY_ID}-ch1`,
  };
}
