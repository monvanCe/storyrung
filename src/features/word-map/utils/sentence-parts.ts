// Cümleyi, kelimeye ait token'lar kalın olacak biçimde parçalar (ifadenin tüm token'ları aynı unitId'yi taşır).
export function sentenceParts(sentence: Sentence, unitId: string): { text: string; bold: boolean }[] {
  const parts: { text: string; bold: boolean }[] = [];
  sentence.tokens.forEach((token) => {
    const bold = token.unitId === unitId;
    const text = token.text + (token.trailingSpace ? " " : "");
    const last = parts[parts.length - 1];
    if (last && last.bold === bold) last.text += text;
    else parts.push({ text, bold });
  });
  return parts;
}

// "bugün", "dün" ya da "N gün önce" için gün farkı.
export function daysSince(iso: string, now: Date = new Date()): number {
  const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.max(0, Math.round((day(now) - day(new Date(iso))) / 86400000));
}
