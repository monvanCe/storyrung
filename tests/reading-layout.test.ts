import { readingLayout } from "@/features/reader/utils/reading-layout";

const option = (code: string, script: string, direction: "ltr" | "rtl") =>
  ({ code, name: code, flagEmoji: null, script, direction }) as LanguageOption;
const languages = {
  native: [],
  ui: [],
  pairs: [],
  target: [option("en", "Latn", "ltr"), option("ar", "Arab", "rtl"), option("ja", "Jpan", "ltr")],
} as LanguagesResponse;

describe("readingLayout", () => {
  it("Latin yazı: soldan sağa, kendi yazı tipleri", () => {
    expect(readingLayout("en", languages)).toEqual({ direction: "ltr", useSystemFont: false });
  });
  it("Arapça: sağdan sola ve sistem yazı tipi", () => {
    expect(readingLayout("ar", languages)).toEqual({ direction: "rtl", useSystemFont: true });
  });
  it("Japonca: soldan sağa ama sistem yazı tipi", () => {
    expect(readingLayout("ja", languages)).toEqual({ direction: "ltr", useSystemFont: true });
  });
  it("liste yokken varsayılan düzen", () => {
    expect(readingLayout("en", null)).toEqual({ direction: "ltr", useSystemFont: false });
  });
});
