import { buildChapter } from "./chapter-builder";
import {
  dictionary,
  shortParagraphs,
  buildStoryDetail,
  MOCK_STORY_ID,
} from "./story-lantern";
import { mockState } from "./controls";
import { buildKeyChapter, FIRST_STORY_ID } from "./onboarding";

// Mock kütüphane: gerçek metni yalnızca "The Keeper of Gull Rock" taşır; diğer hikaye ve serilerin
// bölümleri aynı örnek metinden üretilir (`<id>-ch<n>`), böylece her kart okunabilir.

const text = (tr: string, en: string): LocalizedText => ({ tr, en });

const baseCategories: Omit<Category, "storyCount" | "seriesCount" | "notifyRequested">[] = [
  {
    id: "cat-mystery",
    slug: "mystery",
    kind: "genre",
    title: text("Gizem", "Mystery"),
    description: text("İpuçlarını birleştir.", "Piece the clues together."),
    language: "en",
    genre: "mystery",
    levels: ["A1", "A2", "B1"],
    itemCount: 2,
    coverSeed: "mystery",
    order: 1,
    isComingSoon: false,
  },
  {
    id: "cat-adventure",
    slug: "adventure",
    kind: "genre",
    title: text("Macera", "Adventure"),
    description: null,
    language: "en",
    genre: "adventure",
    levels: ["A1", "A2"],
    itemCount: 2,
    coverSeed: "adventure",
    order: 2,
    isComingSoon: false,
  },
  {
    id: "cat-scifi",
    slug: "sci-fi",
    kind: "genre",
    title: text("Bilim kurgu", "Sci-fi"),
    description: null,
    language: "en",
    genre: "sci_fi",
    levels: ["A2"],
    itemCount: 1,
    coverSeed: "scifi",
    order: 3,
    isComingSoon: false,
  },
  {
    id: "cat-daily",
    slug: "slice-of-life",
    kind: "genre",
    title: text("Günlük hayat", "Slice of life"),
    description: null,
    language: "en",
    genre: "slice_of_life",
    levels: ["A2"],
    itemCount: 1,
    coverSeed: "daily",
    order: 4,
    isComingSoon: false,
  },
  {
    id: "cat-short",
    slug: "short-reads",
    kind: "collection",
    title: text("Kısa okumalar", "Short reads"),
    description: text("10 dakikadan kısa.", "Under 10 minutes."),
    language: "en",
    genre: null,
    levels: ["A1", "A2"],
    itemCount: 3,
    coverSeed: "short",
    order: 5,
    isComingSoon: false,
  },
  {
    id: "cat-classics",
    slug: "british-classics",
    kind: "collection",
    title: text("Klasikler", "Classics"),
    description: text(
      "1929 öncesi eserlerden uyarlamalar.",
      "Adapted from works before 1929.",
    ),
    language: "en",
    genre: null,
    levels: [],
    itemCount: 0,
    coverSeed: "classics",
    order: 6,
    isComingSoon: true,
  },
];

function story(
  id: string,
  title: string,
  genre: Genre,
  length: StoryLength,
  categoryIds: string[],
): StorySummary {
  return {
    id,
    owner: "library",
    seriesId: null,
    title,
    genre,
    level: "A2",
    length,
    categoryIds,
    source: "ai",
    chapterCount: 1,
    coverSeed: id,
  };
}

const lantern = buildStoryDetail().story;
const stories: StorySummary[] = [
  { ...lantern, categoryIds: ["cat-mystery"] },
  story("mock-story-clockmaker", "The Clockmaker's Note", "mystery", "short", [
    "cat-mystery",
    "cat-short",
  ]),
  story(FIRST_STORY_ID, "The Key on the Beach", "mystery", "short", [
    "cat-short",
  ]),
  story("mock-story-tea", "Two Cups of Tea", "slice_of_life", "short", [
    "cat-daily",
    "cat-short",
  ]),
  story("mock-story-clouds", "Above the Clouds", "adventure", "short", [
    "cat-adventure",
    "cat-short",
  ]),
];

const series: SeriesSummary[] = [
  {
    id: "mock-series-mars",
    owner: "library",
    title: "Letters from Mars",
    genre: "sci_fi",
    categoryIds: ["cat-scifi"],
    level: "A2",
    chapterCount: 6,
    status: "active",
    coverSeed: "mars",
    nextChapterAt: new Date(Date.now() + 86_400_000).toISOString(),
  },
  {
    id: "mock-series-river",
    owner: "library",
    title: "A River Called Home",
    genre: "adventure",
    categoryIds: ["cat-adventure"],
    level: "A2",
    chapterCount: 7,
    status: "active",
    coverSeed: "river",
    nextChapterAt: null,
  },
];
const publishedCount: Record<string, number> = {
  "mock-series-mars": 3,
  "mock-series-river": 2,
};

const items: LibraryItem[] = [
  ...stories.map((item, index): LibraryItem => ({
    kind: "story",
    story: item,
    series: null,
    knownRatio: 0.94 + index * 0.01,
    progress: null,
  })),
  ...series.map((item, index): LibraryItem => ({
    kind: "series",
    story: null,
    series: item,
    knownRatio: 0.95 + index * 0.01,
    progress: null,
  })),
];

const itemCategories = (item: LibraryItem) =>
  (item.story ?? item.series)!.categoryIds;
const itemGenre = (item: LibraryItem) => (item.story ?? item.series)!.genre;

function currentCategories(): Category[] {
  return baseCategories.map((category) => {
    const inCategory = items.filter((item) => itemCategories(item).includes(category.id));
    const seriesCount = inCategory.filter((item) => item.series).length;
    return {
      ...category,
      itemCount: inCategory.length,
      storyCount: inCategory.length - seriesCount,
      seriesCount,
      notifyRequested: mockState.notifyCategories.has(category.id),
    };
  });
}

export function listCategories(): Category[] {
  return currentCategories();
}

export function listLibrary(query: URLSearchParams): Page<LibraryItem> {
  const categoryId = query.get("categoryId");
  const genre = query.get("genre");
  const kind = query.get("kind");
  const filtered = items.filter(
    (item) =>
      (!categoryId || itemCategories(item).includes(categoryId)) &&
      (!genre || itemGenre(item) === genre) &&
      (!kind || item.kind === kind),
  );
  return { items: filtered, nextCursor: null };
}

// Sunucu ilerlemeyi senkrondan bilir (M8); mock'ta yalnızca Gull Rock "okuyorum" görünür.
export function listMyLibrary(filter: string): Page<LibraryItem> {
  const reading = items
    .filter((item) => item.story?.id === MOCK_STORY_ID)
    .map((item) => ({
      ...item,
      progress: { chaptersFinished: 0, lastChapterId: null },
    }));
  const finished: LibraryItem[] = [];
  const pick = {
    in_progress: reading,
    finished,
    all: reading,
    personal: [],
    following: items.filter(
      (item) => item.series && mockState.following.has(item.series.id),
    ),
  }[filter];
  return { items: pick ?? [], nextCursor: null };
}

export function getCategoryDetail(id: string): CategoryDetail | null {
  const category = currentCategories().find((item) => item.id === id);
  if (!category) return null;
  const inCategory = items.filter((item) => itemCategories(item).includes(id));
  return {
    category,
    featured: inCategory.slice(0, 2),
    items: { items: inCategory, nextCursor: null },
  };
}

export function getRecommendations(): RecommendationItem[] {
  const find = (predicate: (item: LibraryItem) => boolean) =>
    items.find(predicate)!;
  const gull = find((item) => item.story?.id === MOCK_STORY_ID);
  const mars = find((item) => item.series?.id === "mock-series-mars");
  return [
    { reason: "continue", item: gull, chapterId: "mock-chapter-lantern-1" },
    { reason: "daily_chapter", item: mars, chapterId: "mock-series-mars-ch3" },
    ...items
      .filter((item) => item !== gull && item !== mars)
      .slice(0, 3)
      .map((item): RecommendationItem => ({
        reason: "new_for_level",
        item,
        chapterId: null,
      })),
  ];
}

// Mock bölümlerin metni kısa; sunucunun bildirdiği kelime sayısı gerçek bir bölümü (yaklaşık 9 dk) temsil eder.
const CHAPTER_WORDS = 1080;

function chapterSummaries(
  ownerId: string,
  count: number,
  published: number,
): ChapterSummary[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `${ownerId}-ch${index + 1}`,
    index: index + 1,
    title: `Chapter ${index + 1}`,
    wordCount: CHAPTER_WORDS,
    publishedAt: new Date(Date.UTC(2026, 11, 1 + index)).toISOString(),
    isPublished: index < published,
    hasEasier: false,
  }));
}

export function getCatalogStoryDetail(id: string): StoryDetail | null {
  if (id === MOCK_STORY_ID) return buildStoryDetail();
  const found = stories.find((item) => item.id === id);
  if (found)
    return {
      story: found,
      chapters: chapterSummaries(id, found.chapterCount, found.chapterCount),
    };
  // Seri bölümleri de bir "hikaye" gibi açılır: seri id'si bölümlerin storyId'sidir.
  const owner = series.find((item) => item.id === id);
  if (!owner) return null;
  const summary: StorySummary = {
    ...story(id, owner.title, owner.genre, "long", owner.categoryIds),
    seriesId: id,
    chapterCount: owner.chapterCount,
    level: owner.level,
  };
  return {
    story: summary,
    chapters: chapterSummaries(id, owner.chapterCount, publishedCount[id] ?? 0),
  };
}

export function getSeriesDetail(id: string): SeriesDetail | null {
  const found = series.find((item) => item.id === id);
  if (!found) return null;
  return {
    series: found,
    characters: [{ name: "Mira", role: "main", traits: "curious, brave" }],
    premise:
      "A girl on a lonely island follows strange signs and finds more than she was looking for.",
    chapters: chapterSummaries(id, found.chapterCount, publishedCount[id] ?? 0),
    following: mockState.following.has(id),
  };
}

export function setFollowing(
  id: string,
  follow: boolean,
): { following: boolean; nextChapterAt: string | null } | null {
  const found = series.find((item) => item.id === id);
  if (!found) return null;
  if (follow) mockState.following.add(id);
  else mockState.following.delete(id);
  return {
    following: follow,
    nextChapterAt: follow ? found.nextChapterAt : null,
  };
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
  const owner =
    stories.find((item) => item.id === ownerId) ??
    series.find((item) => item.id === ownerId);
  if (!owner) return null;
  return buildChapter({
    id: chapterId,
    storyId: ownerId,
    index: Number(number),
    title: `${owner.title} · ${number}`,
    level: owner.level,
    paragraphs: shortParagraphs,
    dictionary,
    newUnitIds: ["u-flickered", "u-shore"],
    glossLanguage,
    declaredWordCount: CHAPTER_WORDS,
  });
}

export function getLevelStatus(): LevelStatus {
  return {
    level: "A2",
    language: "en",
    booksEquivalent: 3,
    newWordTapRate: 0.08,
    suggestion: mockState.levelSuggestion,
    targetLevel:
      mockState.levelSuggestion === "up"
        ? "B1"
        : mockState.levelSuggestion === "down"
          ? "A1"
          : null,
  };
}

export function getFirstStory(): { story: StorySummary; chapterId: string } {
  const found = stories.find((item) => item.id === FIRST_STORY_ID)!;
  return { story: found, chapterId: `${FIRST_STORY_ID}-ch1` };
}
