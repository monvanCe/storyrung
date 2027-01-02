import { buildChapter } from "./chapter-builder";

export const MOCK_STORY_ID = "mock-story-lantern";
export const MOCK_CHAPTER_SHORT_ID = "mock-chapter-lantern-1";
export const MOCK_CHAPTER_LONG_ID = "mock-chapter-lantern-2";

export const dictionary = {
  "u-lantern": { meaning: "Deniz fenerinin tepesindeki büyük lamba." },
  "u-stairs": {
    meaning: "merdiven, basamaklar",
    note: "Genelde çoğul kullanılır.",
  },
  "u-old": { meaning: "eski, yaşlı" },
  "u-lighthouse": { meaning: "deniz feneri" },
  "u-dark": { meaning: "karanlık" },
  "u-wind": { meaning: "rüzgâr" },
  "u-cold": { meaning: "soğuk" },
  "u-grandfather": { meaning: "dede" },
  "u-lost": { meaning: "kayıp, kaybolmuş" },
  "u-boat": { meaning: "tekne, kayık" },
  "u-night": { meaning: "gece" },
  "u-morning": { meaning: "sabah" },
  "u-home": { meaning: "ev; eve" },
  "u-give-up": {
    meaning: "Dede bütün gece aradı, sabah aramayı bırakıp vazgeçti.",
    note: 'Başka cümlede "give up sugar" şekeri bırakmak olur.',
  },
  "u-light": { meaning: "ışık" },
  "u-flickered": { meaning: "Işık bir yandı bir söndü, sonra sabitlendi." },
  "u-shore": { meaning: "Fenerin ışığı sonunda kıyıya ulaştı." },
  "u-climbed": { meaning: "tırmandı", note: "climb fiilinin geçmiş hali." },
  "u-look-for": { meaning: "aradı", note: "look for: aramak." },
  "u-sea": { meaning: "deniz" },
  "u-storm": { meaning: "fırtına" },
  "u-waves": { meaning: "dalgalar" },
  "u-quiet": { meaning: "sessiz" },
  "u-small": { meaning: "küçük" },
  "u-window": { meaning: "pencere" },
};

const shortQuestions: ChapterQuestion[] = [
  {
    id: "q1",
    prompt: "Why did Mira light the lantern again?",
    kind: "multiple_choice",
    options: [
      "Her grandfather asked her to.",
      "She hoped the boat was still out there.",
      "The wind was too cold.",
    ],
    answerIndex: 1,
  },
  {
    id: "q2",
    prompt: "Mira's grandfather went home in the morning.",
    kind: "true_false",
    options: ["True", "False"],
    answerIndex: 0,
  },
];

const longQuestions: ChapterQuestion[] = [
  {
    id: "q1",
    prompt: "What did Mira do again and again?",
    kind: "multiple_choice",
    options: [
      "She climbed the stairs.",
      "She sailed the boat.",
      "She went home.",
    ],
    answerIndex: 0,
  },
  {
    id: "q2",
    prompt: "The storm was still there in the morning.",
    kind: "true_false",
    options: ["True", "False"],
    answerIndex: 1,
  },
];

const easierParagraphs = [
  ["~Mira went up the stairs.", "The lantern was dark.", "The wind was cold."],
  [
    "Her grandfather looked for the lost boat. In the morning he {gave up|give up}.",
  ],
  [
    "~Mira did not give up.",
    "She lit the lantern.",
    "The light found the shore.",
  ],
];

export const shortParagraphs = [
  [
    "~Mira climbed the stairs of the old lighthouse.",
    "The lantern at the top was dark, and the wind was cold.",
  ],
  [
    "Her grandfather {looked for|look for} the lost boat all night, but in the morning he {gave up|give up} and went home.",
  ],
  [
    "~Mira did not.",
    "She lit the lantern again.",
    "Its light flickered once, twice, and then it found the shore.",
  ],
];

const longPool = [
  [
    "The sea was quiet that morning.",
    "A small boat rocked near the shore, and the old lighthouse stood above it.",
  ],
  [
    "~Mira looked out of the window and saw the waves.",
    "The wind was cold, but the light of the lantern was warm.",
  ],
  [
    "At night a storm came from the sea.",
    "The waves were loud, and the lantern flickered in the dark.",
  ],
  [
    'Her grandfather said, "A lost boat needs a light."',
    "So ~Mira climbed the stairs again and again.",
  ],
  [
    "In the morning the storm was gone, and the shore was quiet.",
    "~Mira did not {give up}, and the boat came home.",
  ],
];

function repeat<T>(items: T[], times: number): T[] {
  return Array.from({ length: times }, () => items).flat();
}

export function buildShortChapter(glossLanguage: LanguageCode): Chapter {
  return buildChapter({
    id: MOCK_CHAPTER_SHORT_ID,
    storyId: MOCK_STORY_ID,
    index: 1,
    title: "The Lantern",
    level: "A2",
    paragraphs: shortParagraphs,
    dictionary,
    newUnitIds: ["u-flickered", "u-shore"],
    glossLanguage,
    questions: shortQuestions,
  });
}

export function buildEasierChapter(
  chapterId: string,
  glossLanguage: LanguageCode,
): Chapter | null {
  if (chapterId !== MOCK_CHAPTER_SHORT_ID) return null;
  return buildChapter({
    id: `${chapterId}-easier`,
    storyId: MOCK_STORY_ID,
    index: 1,
    title: "The Lantern",
    level: "A1",
    paragraphs: easierParagraphs,
    dictionary,
    newUnitIds: ["u-shore"],
    glossLanguage,
    variant: "easier",
    parentChapterId: chapterId,
    questions: shortQuestions,
  });
}

// Akıcılık denemesi için uzun bölüm (yaklaşık 40 paragraf).
export function buildLongChapter(glossLanguage: LanguageCode): Chapter {
  return buildChapter({
    id: MOCK_CHAPTER_LONG_ID,
    storyId: MOCK_STORY_ID,
    index: 2,
    title: "The Long Night",
    level: "A2",
    paragraphs: repeat(longPool, 8),
    dictionary,
    newUnitIds: ["u-storm", "u-waves"],
    glossLanguage,
    questions: longQuestions,
  });
}

export function buildStoryDetail(): StoryDetail {
  const short = buildShortChapter("tr");
  const long = buildLongChapter("tr");
  const summary = (chapter: Chapter): ChapterSummary => ({
    id: chapter.id,
    index: chapter.index,
    title: chapter.title,
    wordCount: chapter.wordCount,
    publishedAt: chapter.publishedAt,
    isPublished: true,
    hasEasier: chapter.id === MOCK_CHAPTER_SHORT_ID,
  });
  return {
    story: {
      id: MOCK_STORY_ID,
      owner: "library",
      seriesId: null,
      title: "The Keeper of Gull Rock",
      genre: "mystery",
      level: "A2",
      length: "medium",
      categoryIds: [],
      source: "ai",
      chapterCount: 2,
      coverSeed: "gull-rock",
    },
    chapters: [summary(short), summary(long)],
  };
}
