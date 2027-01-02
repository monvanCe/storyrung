import { buildChapter } from "./chapter-builder";
import { mockState } from "./controls";
import { configFixture } from "./fixtures";

// Mock seviye belirleme: 14 kısa cümle, hedef kelimeler {kelime:seviye} ile işaretli. İlk üç cümle panodaki örneklerdir.
const SENTENCES = [
  "The old boat was {drifting:B1} to the {rocks:A2}, but no one on {deck:B1} saw it.",
  "She was {reluctant:B2} to open the {heavy:A2} door at night.",
  "He {gave up:B1} and went home in the {rain:A1}.",
  "My {friend:A1} bought a {ticket:A2} for the early {train:A1}.",
  "The {narrow:A2} street was {crowded:A2} with {tourists:B1}.",
  "A {stubborn:B1} child will not {borrow:A2} anything.",
  "They watched the {river:A1} {vanish:B1} into the {fog:B1}.",
  "Her {subtle:B2} smile gave no {hint:B1} of the answer.",
  "We drank {water:A1} and ate {bread:A1} by the road.",
  "The {ancient:B1} map showed a {hidden:A2} {harbor:A2}.",
  "It was {inevitable:B2} that the {meticulous:B2} clerk would notice.",
  "He tried to {hesitate:B1} less and {endeavor:B2} more.",
  "The shop was {lonely:A2} and the {smell:A1} of {smoke:A2} was strong.",
  "Their {relentless:B2} search began to {dwindle:B2} at dawn.",
];
const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];

export function placementSentences(): PlacementSentence[] {
  return SENTENCES.map((source, index) => {
    let text = "";
    const items: PlacementItem[] = [];
    for (const part of source.split(/(\{[^}]+\})/)) {
      const match = /^\{([^:]+):(A1|A2|B1|B2)\}$/.exec(part);
      if (!match) {
        text += part;
        continue;
      }
      const word = match[1];
      items.push({
        lemmaId: `lm-${word.replace(" ", "-")}`,
        text: word,
        level: match[2] as CefrLevel,
        start: text.length,
        end: text.length + word.length,
      });
      text += word;
    }
    return { id: `ps-${index + 1}`, text, items };
  });
}

function placementItems(): PlacementItem[] {
  return placementSentences().flatMap((sentence) => sentence.items);
}

// Dokunulan kelimelerin oranı bir seviyede yarıyı aşarsa kişi o basamaktadır; hiçbirinde aşmazsa B2.
export function submitPlacement(
  request: Partial<PlacementRequest> | null,
): PlacementResult | null {
  if (!request?.shownLemmaIds || !request.tappedLemmaIds || !mockState.profile)
    return null;
  let result: PlacementResult;
  if (request.selfSelectedLevel) {
    result = {
      level: request.selfSelectedLevel,
      seededKnownCount: 0,
      estimatedKnownWords: configFixture.vocabularyByLevel[request.selfSelectedLevel],
    };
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
      estimatedKnownWords: configFixture.vocabularyByLevel[level],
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
  "u-whispered": { meaning: "fısıldamak", note: "Küçük kız kapıyı alçak sesle, fısıldayarak söyledi." },
  "u-stuck": { meaning: "sıkışmış, açılmayan", note: "Mavi kapı sıkışmıştı, kolay açılmadı." },
  "u-give-up": { meaning: "vazgeçmek", note: "Kapı açılmasa da Leo vazgeçmedi." },
  "u-key": { meaning: "anahtar" },
  "u-beach": { meaning: "kumsal, plaj" },
  "u-door": { meaning: "kapı" },
  "u-hill": { meaning: "tepe" },
};

// Kelime kartındaki başlık (lemma) ve tür satırı panodaki gibidir; gerçek sunucu WordDetail.unit.pos alanını bu biçimde verir.
export const keyWordDetails: Record<string, { text: string; pos: string; type: UnitType }> = {
  "u-harbor": { text: "harbor", pos: "isim", type: "lemma" },
  "u-whispered": { text: "whisper", pos: "fiil · geçmiş: whispered", type: "lemma" },
  "u-stuck": { text: "stuck", pos: "sıfat", type: "lemma" },
  "u-give-up": { text: "give up", pos: "kalıp fiil · 2 kelime", type: "phrase" },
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
    newUnitIds: ["u-harbor", "u-whispered", "u-stuck", "u-give-up"],
    glossLanguage,
    declaredWordCount: 220,
  });
}
