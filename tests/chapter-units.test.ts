import { chapterUnits } from "@/shared/word-progress/utils/chapter-units";
import { buildShortChapter } from "@/core/shared/api/mock/story-lantern";

describe("chapterUnits", () => {
  const chapter = buildShortChapter("tr");
  it("her birimi bir kez, ifadeyi birleşik metinle verir", () => {
    const units = chapterUnits(chapter);
    const ids = units.map((unit) => unit.unitId);
    expect(new Set(ids).size).toBe(ids.length);
    const phrase = units.find((unit) => unit.unitType === "phrase");
    expect(phrase?.text).toMatch(/ /);
  });
  it("yeni birimlerin hepsi bölümde bulunur", () => {
    const ids = new Set(chapterUnits(chapter).map((unit) => unit.unitId));
    chapter.newUnitIds.forEach((id) => expect(ids.has(id)).toBe(true));
  });
});
