import { keyWordDetails } from "./onboarding";

// GET /words/:unitId. Mock yalnızca ilk hikayenin kelimelerini bilir.
export function getWordDetail(unitId: string): WordDetail | null {
  const unit = keyWordDetails[unitId];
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
