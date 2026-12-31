// Bölümde ilk kez tanıtılan birimler ve bu bölümdeki anlamları.
export function newChapterWords(
  chapter: Chapter,
  units: WordUnit[],
): { unitId: string; text: string; meaning: string }[] {
  const glosses = new Map(chapter.glosses.map((gloss) => [gloss.unitId, gloss]));
  return units
    .filter((unit) => chapter.newUnitIds.includes(unit.unitId) && glosses.has(unit.unitId))
    .map((unit) => ({ unitId: unit.unitId, text: unit.text, meaning: glosses.get(unit.unitId)!.meaning }));
}
