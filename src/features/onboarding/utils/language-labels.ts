// Kod rozeti: "zh-Hans" -> "ZH", "pt-BR" -> "PT-BR" (yazı sistemi parçası atılır, bölge kalır).
export function codeBadge(code: string): string {
  return code
    .split("-")
    .filter((part, index) => index === 0 || part.length !== 4)
    .join("-")
    .toUpperCase();
}

// Dilin arayüz dilindeki adı ("İngilizce"); desteklenmiyorsa kendi dilindeki ad.
export function displayName(code: string, uiLanguage: string, fallback: string): string {
  try {
    return new Intl.DisplayNames([uiLanguage], { type: "language" }).of(code) ?? fallback;
  } catch {
    return fallback;
  }
}
