type CefrLevel = "A1" | "A2" | "B1" | "B2";
type LanguageCode = string;               // BCP 47 dil etiketi: "tr", "en", "pt-BR", "zh-Hans"; liste backend\'den gelir (GET /v1/languages)
type LocalizedText = Record<LanguageCode, string>;   // arayüz diline göre metin: { tr: "...", en: "..." }
type Plan = "free" | "premium";
type WordStatus = "new" | "learning" | "known";
type ContentOwner = "library" | "personal";
type StoryLength = "short" | "medium" | "long";
type AuthProvider = "apple" | "google";
type UnitType = "lemma" | "phrase";       // tek kelime ya da çok kelimeli ifade
type Genre =
  | "mystery" | "adventure" | "romance" | "sci_fi" | "fantasy"
  | "slice_of_life" | "horror_light" | "comedy" | "history";
