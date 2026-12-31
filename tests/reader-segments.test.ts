import { buildShortChapter } from "@/core/shared/api/mock/story-lantern";
import { buildSegments } from "@/features/reader/utils/build-segments";

describe("okuyucu parçaları", () => {
  const chapter = buildShortChapter("tr");
  const sentence = chapter.paragraphs[1].sentences[0];
  const segments = buildSegments(sentence, new Set(["u-flickered"]), new Map());

  it("ifade tek dokunulabilir parça olur", () => {
    const phrase = segments.find((segment) => segment.unit?.unitId === "u-give-up");
    expect(phrase?.text).toBe("gave up");
    expect(phrase?.unit?.unitType).toBe("phrase");
  });

  it("ifadenin token'ları aynı birimi taşır ve yalnızca ilki phraseStart olur", () => {
    const tokens = sentence.tokens.filter((token) => token.unitId === "u-give-up");
    expect(tokens).toHaveLength(2);
    expect(tokens.map((token) => token.phraseStart)).toEqual([true, false]);
  });

  it("sözlükte olmayan kelime ve noktalama dokunulamaz", () => {
    expect(segments.find((segment) => segment.text === "morning")?.unit).not.toBeNull();
    expect(segments.find((segment) => segment.text === "all")?.unit).toBeNull();
    expect(segments.find((segment) => segment.text === ".")?.unit).toBeNull();
  });

  it("yeni kelimeler işaretlenir", () => {
    const third = chapter.paragraphs[2].sentences[2];
    const flickered = buildSegments(third, new Set(["u-flickered"]), new Map()).find(
      (segment) => segment.unit?.unitId === "u-flickered",
    );
    expect(flickered?.isNewInChapter).toBe(true);
  });

  it("her dokunulabilir token'ın bir anlamı var", () => {
    const glossIds = new Set(chapter.glosses.map((gloss) => gloss.id));
    chapter.paragraphs.flatMap((p) => p.sentences.flatMap((s) => s.tokens)).forEach((token) => {
      if (token.unitId) expect(glossIds.has(token.glossId as string)).toBe(true);
    });
  });
});
