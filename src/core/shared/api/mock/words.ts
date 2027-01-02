import { keyWordDetails } from "./onboarding";

// GET /words/:unitId. Mock yalnızca ilk hikayenin kelimelerini bilir.
const catalogWords: Record<string, { text: string; pos: string | null; type: UnitType }> = {
  "u-lantern": { text: "lantern", pos: "isim", type: "lemma" },
  "u-flickered": { text: "flicker", pos: "fiil · geçmiş: flickered", type: "lemma" },
  "u-shore": { text: "shore", pos: "isim", type: "lemma" },
};

export function getWordDetail(unitId: string): WordDetail | null {
  const unit = keyWordDetails[unitId] ?? catalogWords[unitId];
  if (!unit) return null;
  return {
    unit: {
      id: unitId,
      type: unit.type,
      text: unit.text,
      pos: unit.pos,
      cefr: "A2",
      language: "en",
      baseGloss: "",
      glossLanguage: "tr",
      forms: [],
    },
    userWord: null,
    recentSentences: [],
    nextOccurrence: null,
  };
}
