import { buildChapter } from "./chapter-builder";
import { mockState } from "./controls";

// Mock seviye belirleme: her seviyeden 9 kelime (toplam 36). Kelimeler hedef dildedir (İngilizce).
const WORDS: Record<CefrLevel, string[]> = {
  A1: ["house", "water", "friend", "happy", "early", "street", "bread", "river", "smile"],
  A2: ["ticket", "borrow", "crowded", "lonely", "repair", "journey", "narrow", "harbor", "whisper"],
  B1: ["reluctant", "ancient", "surrender", "glimpse", "stubborn", "scatter", "vanish", "bargain", "hesitate"],
  B2: ["meticulous", "subtle", "endeavor", "ambiguous", "reckon", "dwindle", "conceive", "inevitable", "relentless"],
};
const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];

export function placementItems(): PlacementItem[] {
  // Satırlar karışık seviye taşısın diye seviyeler sırayla dağıtılır.
  return WORDS.A1.flatMap((_, index) =>
    LEVELS.map((level) => ({
      lemmaId: `lm-${WORDS[level][index]}`,
      text: WORDS[level][index],
      level,
    })),
  );
}

// Dokunulan kelimelerin oranı bir seviyede yarıyı aşarsa kişi o basamaktadır; hiçbirinde aşmazsa B2.
export function submitPlacement(
  request: Partial<PlacementRequest> | null,
): PlacementResult | null {
  if (!request?.shownLemmaIds || !request.tappedLemmaIds || !mockState.profile)
    return null;
  let result: PlacementResult;
  if (request.selfSelectedLevel) {
    result = { level: request.selfSelectedLevel, seededKnownCount: 0 };
  } else {
    const byId = new Map(placementItems().map((item) => [item.lemmaId, item]));
    const tapped = new Set(request.tappedLemmaIds);
    const level =
      LEVELS.find((candidate) => {
        const shown = request.shownLemmaIds!.filter(
          (id) => byId.get(id)?.level === candidate,
        );
        const unknown = shown.filter((id) => tapped.has(id));
        return shown.length > 0 && unknown.length / shown.length > 0.5;
      }) ?? "B2";
    result = {
      level,
      seededKnownCount: request.shownLemmaIds.filter((id) => !tapped.has(id))
        .length,
    };
  }
  mockState.profile = {
    ...mockState.profile,
    level: result.level,
    levelsByLanguage: {
      ...mockState.profile.levelsByLanguage,
      [mockState.profile.targetLanguage]: result.level,
    },
    placementDone: true,
  };
  return result;
}

export const FIRST_STORY_ID = "mock-story-key";

const keyParagraphs = [
  [
    "Leo found an old key on the beach near the harbor.",
    "Nobody knew what it opened.",
  ],
  [
    'At last, a small girl whispered, "Try the blue door on the hill."',
    "The door was stuck, but Leo did not {give up|give up}.",
  ],
];

const keyDictionary = {
  "u-harbor": { meaning: "liman", note: "Leo anahtarı limanın yakınındaki kumsalda buldu." },
  "u-whispered": { meaning: "fısıldamak (geçmiş: whispered)", note: "Küçük kız alçak sesle, fısıldayarak söyledi." },
  "u-stuck": { meaning: "sıkışmış, açılmayan", note: "Mavi kapı sıkışmıştı, kolay açılmadı." },
  "u-give-up": { meaning: "vazgeçmek", note: "Kapı açılmasa da Leo vazgeçmedi." },
  "u-key": { meaning: "anahtar" },
  "u-beach": { meaning: "kumsal, plaj" },
  "u-door": { meaning: "kapı" },
  "u-hill": { meaning: "tepe" },
};

export function buildKeyChapter(
  chapterId: string,
  glossLanguage: LanguageCode,
): Chapter {
  return buildChapter({
    id: chapterId,
    storyId: FIRST_STORY_ID,
    index: 1,
    title: "The Key on the Beach",
    level: "A2",
    paragraphs: keyParagraphs,
    dictionary: keyDictionary,
    newUnitIds: ["u-harbor", "u-stuck"],
    glossLanguage,
  });
}
