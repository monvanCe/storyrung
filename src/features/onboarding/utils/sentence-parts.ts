export interface SentencePart {
  text: string;
  item: PlacementItem | null;
  spaceBefore: boolean; // önünde boşluk varsa kelimeler arası .27em aralık
}

// Cümleyi hedef kelimelere (start/end) ve aralarındaki düz kelimelere böler; noktalama yapıştığı kelimede kalır.
export function splitSentence(sentence: PlacementSentence): SentencePart[] {
  const parts: SentencePart[] = [];
  const { text } = sentence;
  const push = (at: number, word: string, item: PlacementItem | null) =>
    parts.push({ text: word, item, spaceBefore: parts.length > 0 && text[at - 1] === " " });
  const plain = (from: number, to: number) => {
    for (const match of text.slice(from, to).matchAll(/\S+/g)) push(from + match.index, match[0], null);
  };
  let cursor = 0;
  for (const item of [...sentence.items].sort((a, b) => a.start - b.start)) {
    plain(cursor, item.start);
    push(item.start, text.slice(item.start, item.end), item);
    cursor = item.end;
  }
  plain(cursor, text.length);
  return parts;
}
