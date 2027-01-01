import { languagesMultiFixture, languagesSingleFixture } from "@/core/shared/api/mock/fixtures";
import {
  decideLanguageStep,
  filterLanguages,
  skipsLanguageScreen,
  targetOptionsFor,
} from "@/features/onboarding/utils/language-step";

const defaults = { native: "tr", target: "en", ui: "tr" };

describe("dil ekranını atlama kararı", () => {
  it("iki liste de tek elemanlıysa ekran atlanır", () => {
    const step = decideLanguageStep(languagesSingleFixture, defaults);
    expect(skipsLanguageScreen(step)).toBe(true);
    expect(step).toMatchObject({ native: "tr", target: "en" });
  });

  it("yalnızca biri tekse yalnızca diğeri sorulur", () => {
    const step = decideLanguageStep(
      { ...languagesMultiFixture, native: languagesMultiFixture.native.slice(0, 1) },
      defaults,
    );
    expect(skipsLanguageScreen(step)).toBe(false);
    expect(step).toMatchObject({ askNative: false, askTarget: true });
  });

  it("ikisi de çoksa ikisi de sorulur; hedef diller ana dile göre süzülür", () => {
    const step = decideLanguageStep(languagesMultiFixture, defaults);
    expect(step).toMatchObject({ askNative: true, askTarget: true });
    expect(targetOptionsFor(languagesMultiFixture, "tr").map((option) => option.code)).toEqual(["en"]);
    expect(targetOptionsFor(languagesMultiFixture, "en").map((option) => option.code)).toEqual(["tr"]);
  });

  it("arama ada ve koda göre süzer", () => {
    expect(filterLanguages(languagesMultiFixture.native, "türk").map((option) => option.code)).toEqual(["tr"]);
    expect(filterLanguages(languagesMultiFixture.native, "")).toHaveLength(2);
  });
});
