function pickCode(options: LanguageOption[], preferred: LanguageCode): LanguageCode {
  return options.find((option) => option.code === preferred)?.code ?? options[0].code;
}

// Ekran yalnızca ana dil ve hedef dil listelerinin İKİSİ DE tek seçenekliyse atlanır.
export function decideLanguageStep(
  languages: LanguagesResponse,
  defaults: AppConfig["defaultLanguages"],
): LanguageStep {
  return {
    skip: languages.native.length <= 1 && languages.target.length <= 1,
    native: pickCode(languages.native, defaults.native),
    target: pickCode(languages.target, defaults.target),
  };
}

// Seçilen ana dille izin verilen hedef diller.
export function targetOptionsFor(
  languages: LanguagesResponse,
  native: LanguageCode,
): LanguageOption[] {
  const allowed = new Set(
    languages.pairs.filter((pair) => pair.native === native).map((pair) => pair.target),
  );
  const options = languages.target.filter((option) => allowed.has(option.code));
  return options.length > 0 ? options : languages.target;
}

export function filterLanguages(options: LanguageOption[], query: string): LanguageOption[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return options;
  return options.filter(
    (option) =>
      option.name.toLocaleLowerCase().includes(needle) ||
      option.code.toLocaleLowerCase().includes(needle),
  );
}
