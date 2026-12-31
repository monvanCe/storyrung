import { applyChapterFinished, countsForLevel, filledSegments } from "@/shared/ladder/utils/book-progress";

const story = (length: StoryLength, chapterCount: number) =>
  ({ id: "s1", length, chapterCount }) as StorySummary;

describe("countsForLevel", () => {
  it("kısa kitap yalnızca bitince sayılır", () => {
    expect(countsForLevel("short", 2, 3)).toBe(false);
    expect(countsForLevel("short", 3, 3)).toBe(true);
  });
  it("uzun kitap yarısı geçilince sayılır", () => {
    expect(countsForLevel("long", 3, 8)).toBe(false);
    expect(countsForLevel("long", 4, 8)).toBe(true);
    expect(countsForLevel("medium", 1, 2)).toBe(true);
  });
  it("bölümü olmayan kitap sayılmaz", () => {
    expect(countsForLevel("short", 0, 0)).toBe(false);
  });
});

describe("applyChapterFinished", () => {
  it("bölümleri sayar ve son bölümde finishedAt doldurur", () => {
    const first = applyChapterFinished(null, story("short", 2), "t1");
    expect(first).toMatchObject({ chaptersFinished: 1, finishedAt: null, countsForLevel: false });
    const second = applyChapterFinished(first, story("short", 2), "t2");
    expect(second).toMatchObject({ chaptersFinished: 2, finishedAt: "t2", countsForLevel: true });
  });
  it("kitap bittikten sonra finishedAt değişmez, sayaç taşmaz", () => {
    const done = applyChapterFinished(
      { storyId: "s1", chaptersFinished: 2, finishedAt: "t2", countsForLevel: true, updatedAt: "t2" },
      story("short", 2),
      "t3",
    );
    expect(done).toMatchObject({ chaptersFinished: 2, finishedAt: "t2" });
  });
});

describe("filledSegments", () => {
  it("sayılan kitapları basamak parçası sayısıyla sınırlar", () => {
    const book = (countsForLevel: boolean) => ({ countsForLevel }) as BookProgress;
    expect(filledSegments([book(true), book(false), book(true)], 5)).toBe(2);
    expect(filledSegments(Array.from({ length: 7 }, () => book(true)), 5)).toBe(5);
  });
});
