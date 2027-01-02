// Dilin arayüz dilindeki adı ("en" → "İngilizce").
export function languageName(code: LanguageCode, uiLanguage: LanguageCode): string {
  try {
    return new Intl.DisplayNames([uiLanguage], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}
