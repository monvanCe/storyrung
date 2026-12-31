// Cümlenin token'larını çizim parçalarına çevirir. Aynı ifadenin token'ları tek parça olur,
// böylece ifadeye nerede dokunulursa dokunulsun tek birim seçilir.
export function buildSegments(
  sentence: Sentence,
  newUnitIds: Set<string>,
  words: Map<string, UserWord>,
): TextSegment[] {
  const segments: TextSegment[] = [];
  const tokens = sentence.tokens;
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];
    const unitId = token.unitId;
    let end = index;
    if (unitId && token.unitType === "phrase") {
      while (
        end + 1 < tokens.length &&
        tokens[end + 1].unitId === unitId &&
        !tokens[end + 1].phraseStart
      ) {
        end += 1;
      }
    }
    const group = tokens.slice(index, end + 1);
    const text = group
      .map(
        (item, position) =>
          item.text +
          (position < group.length - 1 && item.trailingSpace ? " " : ""),
      )
      .join("");
    const last = group[group.length - 1];
    segments.push({
      key: `${sentence.id}:${token.i}`,
      text,
      trailingSpace: last.trailingSpace,
      sentenceId: sentence.id,
      unit:
        unitId && token.unitType
          ? { unitId, unitType: token.unitType, text }
          : null,
      glossId: token.glossId,
      isNewInChapter: !!unitId && newUnitIds.has(unitId),
      status: unitId ? (words.get(unitId)?.status ?? null) : null,
    });
    index = end + 1;
  }
  return segments;
}
