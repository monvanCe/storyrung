// Arayüz diline göre metin; o dilde yoksa İngilizceye düşer.
export function localizedText(
  text: LocalizedText,
  language: LanguageCode,
): string {
  return text[language] ?? text.en ?? Object.values(text)[0] ?? "";
}
