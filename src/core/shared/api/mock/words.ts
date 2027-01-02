import { keyWordDetails } from "./onboarding";

// GET /words/:unitId. Mock yalnızca ilk hikayenin kelimelerini bilir.
const catalogWords: Record<string, { text: string; pos: string | null; type: UnitType; baseGloss: string }> = {
  "u-lantern": { text: "lantern", pos: "isim", type: "lemma", baseGloss: "fener, lamba" },
  "u-flickered": { text: "flicker", pos: "fiil · geçmiş: flickered", type: "lemma", baseGloss: "titrek titrek yanmak" },
  "u-shore": { text: "shore", pos: "isim", type: "lemma", baseGloss: "kıyı" },
  "u-give-up": { text: "give up", pos: "kalıp fiil · 2 kelime", type: "phrase", baseGloss: "vazgeçmek" },
};

export function getWordDetail(unitId: string): WordDetail | null {
  const unit = catalogWords[unitId] ?? { ...keyWordDetails[unitId], baseGloss: "" };
  if (!unit.text) return null;
  if (!unit) return null;
  return {
    unit: {
      id: unitId,
      type: unit.type,
      text: unit.text,
      pos: unit.pos,
      cefr: "A2",
      language: "en",
      baseGloss: unit.baseGloss,
      glossLanguage: "tr",
      forms: [],
    },
    userWord: null,
    recentSentences: [],
    nextOccurrence: null,
  };
}
