// Bölümdeki tüm kelime/ifade birimleri, metinde ilk göründükleri sırayla.
// İfadenin metni, ilk geçtiği cümledeki token'larından birleştirilir.
export function chapterUnits(chapter: Chapter): WordUnit[] {
  const units = new Map<string, WordUnit>();
  chapter.paragraphs.forEach((paragraph) =>
    paragraph.sentences.forEach((sentence) =>
      sentence.tokens.forEach((token) => {
        if (!token.unitId || !token.unitType || units.has(token.unitId)) return;
        const text = sentence.tokens
          .filter((item) => item.unitId === token.unitId)
          .map((item) => item.text)
          .join(" ");
        units.set(token.unitId, {
          unitId: token.unitId,
          unitType: token.unitType,
          text,
        });
      }),
    ),
  );
  return [...units.values()];
}
