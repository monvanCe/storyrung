export interface StoryWord {
  key: string;
  text: string;
  spaceAfter: boolean;
  unitId: string | null;
  sentenceId: string;
  glossId: string | null;
}

// Cümlenin token'larını çizim kelimelerine çevirir; aynı ifadenin token'ları tek kelime olur ("give up").
export function storyWords(sentence: Sentence): StoryWord[] {
  const words: StoryWord[] = [];
  const tokens = sentence.tokens;
  let index = 0;
  while (index < tokens.length) {
    const token = tokens[index];
    let end = index;
    if (token.unitId && token.unitType === "phrase") {
      while (end + 1 < tokens.length && tokens[end + 1].unitId === token.unitId && !tokens[end + 1].phraseStart) end += 1;
    }
    const group = tokens.slice(index, end + 1);
    words.push({
      key: `${sentence.id}:${token.i}`,
      text: group.map((item, position) => item.text + (position < group.length - 1 && item.trailingSpace ? " " : "")).join(""),
      spaceAfter: group[group.length - 1].trailingSpace,
      unitId: token.unitId,
      sentenceId: sentence.id,
      glossId: token.glossId,
    });
    index = end + 1;
  }
  return words;
}
