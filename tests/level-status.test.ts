import { localStatus, mergeStatus } from "@/shared/level-status/utils/merge-status";
import { numberAccusative, numberPossessive } from "@/features/level/utils/tr-numbers";
import { boldParts } from "@/features/level/utils/bold-word";

const book = (storyId: string, countsForLevel: boolean): BookProgress => ({ storyId, chaptersFinished: 1, finishedAt: null, countsForLevel, updatedAt: "" });
const chapter = (chapterId: string, finishedAt: string | null, tapCount: number, newWordTapCount: number): LocalChapterProgress =>
  ({ chapterId, startedAt: "", finishedAt, lastSentenceId: null, tapCount, newWordTapCount, questionsCorrect: null, questionsTotal: null, updatedAt: "", tappedUnitIds: [] }) as LocalChapterProgress;

const local = localStatus({
  level: "A2",
  language: "en",
  books: [book("a", true), book("b", true), book("c", false)],
  chapters: [chapter("c1", "2027-01-01T00:00:00Z", 10, 3), chapter("c2", "2027-01-02T00:00:00Z", 6, 1), chapter("c3", "2026-12-30T00:00:00Z", 9, 9), chapter("c4", null, 5, 5)],
});

describe("seviye durumu (çevrimdışı ve birleşim)", () => {
  it("yerel veriden kitap eşdeğerini ve son iki bitmiş bölümün dokunuşlarını hesaplar", () => {
    expect(local.booksEquivalent).toBe(2);
    expect(local.recentNewWordTaps).toBe(4);
    expect(local.newWordTapRate).toBeCloseTo(4 / 16);
    expect(local.suggestion).toBe("none");
    expect(local.fromServer).toBe(false);
  });

  it("sunucu cevabı varsa sunucu değerleri geçerli, dokunuş sayısı yerelden kalır", () => {
    const merged = mergeStatus({ level: "A2", language: "en", booksEquivalent: 5, newWordTapRate: 0.08, suggestion: "up", targetLevel: "B1" }, local);
    expect(merged.suggestion).toBe("up");
    expect(merged.booksEquivalent).toBe(5);
    expect(merged.recentNewWordTaps).toBe(4);
    expect(merged.fromServer).toBe(true);
  });

  it("sunucu yoksa yerel durum olduğu gibi kalır", () => {
    expect(mergeStatus(undefined, local)).toBe(local);
  });
});

describe("Türkçe sayı ekleri", () => {
  it("0–10 arası sayılara doğru ek getirir", () => {
    expect(numberPossessive(3)).toBe("3'ü");
    expect(numberPossessive(5)).toBe("5'i");
    expect(numberAccusative(7)).toBe("7'sini");
    expect(numberAccusative(6)).toBe("6'sını");
  });
});

describe("quiz cümlesinde kalın kelime", () => {
  it("sorulan kelimeyi ve çekimini bulur", () => {
    expect(boldParts("She was reluctant to open the door.", ["reluctant"])).toEqual([
      { text: "She was ", bold: false },
      { text: "reluctant", bold: true },
      { text: " to open the door.", bold: false },
    ]);
    expect(boldParts("The light flickered.", ["flicker", "flickered"]).some((part) => part.bold && part.text === "flickered")).toBe(true);
    expect(boldParts("Nothing here.", ["zzz"])).toEqual([{ text: "Nothing here.", bold: false }]);
  });
});
