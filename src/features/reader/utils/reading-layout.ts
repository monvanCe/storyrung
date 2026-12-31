const FONT_SCRIPTS = new Set(["Latn", "Cyrl", "Grek"]);

// Dil listesindeki yazı sistemi ve yöne göre okuyucu düzeni.
// Literata ve Inter yalnızca Latin, Kiril ve Yunan yazısını kapsar; diğerlerinde cihazın sistem yazı tipi kullanılır.
export function readingLayout(
  languageCode: LanguageCode,
  languages: LanguagesResponse | null,
): ReadingLayout {
  const option = languages?.target.find((item) => item.code === languageCode);
  return {
    direction: option?.direction ?? "ltr",
    useSystemFont: option ? !FONT_SCRIPTS.has(option.script) : false,
  };
}
