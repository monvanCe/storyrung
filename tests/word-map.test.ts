import { buildSky } from "@/features/word-map/utils/sky-layout";
import { mergeWords } from "@/features/word-map/utils/merge-words";

const word = (unitId: string, status: WordStatus, encounters: number): UserWordListItem => ({
  unitId,
  unitType: "lemma",
  text: unitId.replace("u-", ""),
  status,
  encounters,
  lastSeenAt: "2027-01-02T08:00:00.000Z",
});

const words = [
  ...Array.from({ length: 20 }, (_, index) => word(`u-known-${index}`, "known", 5)),
  ...Array.from({ length: 50 }, (_, index) => word(`u-learn-${index}`, "learning", (index % 4) + 1)),
];

describe("yıldız yerleşimi", () => {
  it("aynı kelimelerle her çağrıda aynı gökyüzünü üretir", () => {
    expect(buildSky(words, 5)).toEqual(buildSky(words, 5));
    expect(buildSky([...words].reverse(), 5)).toEqual(buildSky(words, 5));
  });

  it("konumlar panodaki tohumlu üreticiden gelir (ilk soluk yıldız 191, 24)", () => {
    const { nodes } = buildSky(words, 5);
    const first = nodes.find((node) => node.status !== "known");
    expect(Math.round((first?.x ?? 0) * 340)).toBe(191);
    expect(Math.round((first?.y ?? 0) * 210)).toBe(24);
  });

  it("bildiğin kelimeler parlak yuvalara, diğerleri soluk yuvalara gider; en fazla 46 yıldız", () => {
    const { nodes, labels } = buildSky(words, 5);
    expect(nodes.length).toBeLessThanOrEqual(46);
    expect(nodes.filter((node) => node.status === "known").every((node) => node.radius >= 3)).toBe(true);
    expect(nodes.filter((node) => node.status !== "known").every((node) => node.radius === 2)).toBe(true);
    expect(labels).toHaveLength(4);
  });

  it("kelime yoksa gökyüzü boş kalır", () => {
    expect(buildSky([], 5)).toEqual({ nodes: [], labels: [] });
  });
});

describe("kelime listesi birleştirme", () => {
  it("yerel durum sunucu listesini geçersiz kılar ve yalnız yerelde olanı ekler", () => {
    const local = new Map<string, UserWord>([
      ["u-a", { language: "en", unitId: "u-a", unitType: "lemma", text: "a", status: "known", encounters: 5, taps: 1, manuallySet: true, firstSeenAt: "", lastSeenAt: "2027-01-03T00:00:00.000Z", updatedAt: "" }],
      ["u-b", { language: "en", unitId: "u-b", unitType: "lemma", text: "b", status: "learning", encounters: 0, taps: 1, manuallySet: false, firstSeenAt: "", lastSeenAt: "2027-01-03T00:00:00.000Z", updatedAt: "" }],
    ]);
    const merged = mergeWords([word("u-a", "learning", 2)], local);
    expect(merged.find((item) => item.unitId === "u-a")?.status).toBe("known");
    expect(merged.find((item) => item.unitId === "u-b")?.status).toBe("learning");
    expect(merged).toHaveLength(2);
  });
});
