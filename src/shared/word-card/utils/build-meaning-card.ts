export function buildMeaningCard(params: {
  unit: WordUnit;
  headword: string;
  gloss: Gloss;
  sentence: string;
  word: UserWord | null;
}): MeaningCardModel {
  const { unit, headword, gloss, sentence, word } = params;
  return {
    unitKey: unit.unitId,
    unitType: unit.unitType,
    headword,
    meaningInSentence: gloss.meaning,
    baseMeaning: null,
    note: gloss.note,
    sentence,
    status: word?.status ?? "new",
    encounters: word?.encounters ?? 0,
  };
}
