// Kartın not satırı: yeni kelimede tekrar bilgisi, bildiğin kelimede görülme sayısı, diğerinde sunucu notu ve karşılaşma sayısı.
function buildNote(params: {
  unit: WordUnit;
  gloss: Gloss;
  word: UserWord | null;
  isNewInChapter: boolean;
  nextChapterIndex: number | null;
  knownAfter: number;
  t: (key: string, values?: Record<string, string | number>) => string;
}): string | null {
  const { unit, gloss, word, isNewInChapter, nextChapterIndex, t } = params;
  if (isNewInChapter) {
    return nextChapterIndex ? t("wordCard.noteNew", { index: nextChapterIndex }) : t("wordCard.noteNewNoHint");
  }
  if (word?.status === "known") return t("wordCard.noteKnown", { count: (word.encounters || params.knownAfter) + 1 });
  const count = word && word.encounters > 0 ? word.encounters + 1 : 0;
  const counter = count > 0 ? t(unit.unitType === "phrase" ? "wordCard.noteCountPhrase" : "wordCard.noteCountWord", { count }) : null;
  return [gloss.note, counter].filter(Boolean).join(" ") || null;
}

export function buildMeaningCard(params: {
  unit: WordUnit;
  headword: string;
  gloss: Gloss;
  glossLanguage: LanguageCode;
  kind: string | null;
  baseGloss: string | null;
  word: UserWord | null;
  isNewInChapter: boolean;
  nextChapterIndex: number | null;
  knownAfter: number;
  t: (key: string, values?: Record<string, string | number>) => string;
}): MeaningCardModel {
  const { unit, headword, gloss, baseGloss } = params;
  return {
    unitKey: unit.unitId,
    unitType: unit.unitType,
    headword,
    kind: params.kind,
    meaning: baseGloss ?? gloss.meaning,
    meaningInSentence: baseGloss ? gloss.meaning : null,
    glossLanguage: params.glossLanguage,
    note: buildNote(params),
  };
}
