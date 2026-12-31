import { applyMark, applySeenInChapter, applyTap } from "@/shared/word-progress/utils/word-rules";

const unit: WordUnit = { unitId: "u-shore", unitType: "lemma", text: "shore" };
const other: WordUnit = { unitId: "u-boat", unitType: "lemma", text: "boat" };
const now = "2026-12-31T10:00:00.000Z";

function seen(times: number, start: Map<string, UserWord> = new Map()): Map<string, UserWord> {
  let words = start;
  for (let i = 0; i < times; i += 1) {
    const updated = applySeenInChapter(words, "en", [unit], new Set(), now);
    words = new Map(words);
    updated.forEach((word) => words.set(word.unitId, word));
  }
  return words;
}

describe("karşılaşma kuralları", () => {
  it("5 karşılaşmada 'biliyorum' olur, öncesinde olmaz", () => {
    expect(seen(4).get("u-shore")).toMatchObject({ encounters: 4, status: "new" });
    expect(seen(5).get("u-shore")).toMatchObject({ encounters: 5, status: "known" });
  });

  it("sayaç 5'in üstüne çıkmaz", () => {
    expect(seen(8).get("u-shore")?.encounters).toBe(5);
  });

  it("aynı bölümde birim birden çok geçse de bir kez sayılır", () => {
    const result = applySeenInChapter(new Map(), "en", [unit, other, unit, unit], new Set(), now);
    expect(result).toHaveLength(2);
    expect(result.find((word) => word.unitId === "u-shore")?.encounters).toBe(1);
  });

  it("dokunulan birim o bölümde karşılaşma olarak sayılmaz", () => {
    const result = applySeenInChapter(new Map(), "en", [unit, other], new Set(["u-shore"]), now);
    expect(result.map((word) => word.unitId)).toEqual(["u-boat"]);
  });

  it("dokunma sayacı sıfırlar ve kelimeyi 'öğreniyorum' yapar", () => {
    const known = seen(5).get("u-shore") as UserWord;
    const tapped = applyTap(known, "en", unit, now);
    expect(tapped).toMatchObject({ encounters: 0, status: "learning", taps: 1 });
  });

  it("elle seçilen durum kazanır", () => {
    const marked = applyMark(null, "en", unit, "known", now);
    expect(marked).toMatchObject({ status: "known", manuallySet: true, encounters: 5 });
    expect(applyTap(marked, "en", unit, now).status).toBe("known");

    const learning = applyMark(null, "en", unit, "learning", now);
    const words = new Map([[learning.unitId, { ...learning, encounters: 4 }]]);
    const [after] = applySeenInChapter(words, "en", [unit], new Set(), now);
    expect(after).toMatchObject({ encounters: 5, status: "learning" });
  });
});
