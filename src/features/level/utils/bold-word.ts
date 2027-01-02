// Quiz cümlesinde sorulan kelimeyi (ve çekimlerini) kalın işaretlemek için parçalar.
export function boldParts(prompt: string, words: string[]): { text: string; bold: boolean }[] {
  const escaped = words.filter(Boolean).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return [{ text: prompt, bold: false }];
  const pattern = new RegExp(`\\b(${escaped.join("|")})\\b`, "i");
  const match = pattern.exec(prompt);
  if (!match) return [{ text: prompt, bold: false }];
  const end = match.index + match[0].length;
  return [
    { text: prompt.slice(0, match.index), bold: false },
    { text: match[0], bold: true },
    { text: prompt.slice(end), bold: false },
  ].filter((part) => part.text.length > 0);
}
