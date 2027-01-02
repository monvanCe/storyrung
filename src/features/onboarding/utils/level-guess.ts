import { SELF_SELECT_LEVELS } from "../consts/onboarding";

// Şimdiye kadar gösterilen kelimelerden geçici tahmin: dokunulanların oranı yarıyı aşan ilk seviye; yoksa en üst seviye.
export function guessLevel(sentences: PlacementSentence[], tapped: Set<string>): CefrLevel {
  const shown = sentences.flatMap((sentence) => sentence.items);
  return (
    SELF_SELECT_LEVELS.find((level) => {
      const items = shown.filter((item) => item.level === level);
      return items.length > 0 && items.filter((item) => tapped.has(item.lemmaId)).length / items.length > 0.5;
    }) ?? "B2"
  );
}
