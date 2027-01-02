import * as syncApi from "@/core/shared/api/sync-api";
import { createGuest } from "@/core/shared/api/auth-api";
import { clearTokens } from "@/core/shared/api/token-store";
import { mockState, resetMock } from "@/core/shared/api/mock/controls";
import { replayWord } from "@/core/shared/api/mock/sync";
import { mergeBook, mergeChapter, mergeWord } from "@/core/listeners/merge-changes";
import { pullChanges } from "@/core/listeners/sync-changes";
import { BATCH_SIZE, flushOutbox } from "@/core/listeners/sync-outbox";
import { enqueueEvent, getUserWord, listOutbox } from "@/core/shared/db";
import { expiredChapterIds, newestChapterId, nextChapterIds } from "@/shared/chapter-download/utils/chapter-selection";

jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => store.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void store.set(key, value),
    deleteItemAsync: async (key: string) => void store.delete(key),
  };
});

// Jest'te SQLite yok: veri katmanının bellek içi (web) uygulaması kullanılır.
jest.mock("@/core/shared/db", () => ({
  ...jest.requireActual("@/core/shared/db/outbox.web"),
  ...jest.requireActual("@/core/shared/db/meta.web"),
  ...jest.requireActual("@/core/shared/db/user-words.web"),
  ...jest.requireActual("@/core/shared/db/chapter-progress.web"),
}));

const storage = new Map<string, string>();
Object.assign(globalThis, {
  localStorage: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
  },
});

const selection = { nativeLanguage: "tr", targetLanguage: "en", uiLanguage: "tr", analyticsConsent: false };
const at = (second: number) => `2027-01-02T10:00:${String(second).padStart(2, "0")}.000Z`;

type WordEvent = Extract<SyncEventInput, { type: "word_seen" | "word_tapped" | "word_marked" }>;
const tapped = (id: string, second: number, unitId = "u-1"): WordEvent => ({
  id, occurredAt: at(second), type: "word_tapped", payload: { unitId, unitType: "lemma", chapterId: "c1", sentenceId: "s1" },
});
const marked = (id: string, second: number, status: "known" | "learning"): WordEvent => ({
  id, occurredAt: at(second), type: "word_marked", payload: { unitId: "u-1", unitType: "lemma", status },
});
const seen = (id: string, second: number): WordEvent => ({
  id, occurredAt: at(second), type: "word_seen", payload: { unitId: "u-1", unitType: "lemma", chapterId: "c1" },
});

beforeEach(async () => {
  resetMock();
  storage.clear();
  await clearTokens();
  await createGuest(selection);
  jest.restoreAllMocks();
});

describe("outbox gönderimi", () => {
  it("olayları 500'lük paketlerle yollar ve başarılıları siler", async () => {
    const post = jest.spyOn(syncApi, "postEvents");
    for (let index = 0; index < 1203; index += 1) {
      await enqueueEvent({ id: `e${index}`, occurredAt: at(index % 60), type: "chapter_started", payload: { chapterId: `c${index}` } });
    }
    await flushOutbox();
    expect(post.mock.calls.map(([events]) => events.length)).toEqual([BATCH_SIZE, BATCH_SIZE, 203]);
    expect(await listOutbox(10)).toHaveLength(0);
    expect(mockState.sync.eventIds.size).toBe(1203);
  });

  it("ağ hatasında olaylar outbox'ta kalır", async () => {
    await enqueueEvent(tapped("e1", 1));
    jest.spyOn(syncApi, "postEvents").mockRejectedValueOnce(new Error("offline"));
    await expect(flushOutbox()).rejects.toThrow("offline");
    expect(await listOutbox(10)).toHaveLength(1);
  });

  it("aynı olay tekrar gönderilince çift sayılmaz", async () => {
    await enqueueEvent(tapped("e1", 1));
    await enqueueEvent(tapped("e2", 2));
    await flushOutbox();
    await enqueueEvent(tapped("e2", 2)); // yanıt kaybolmuş gibi aynı id yeniden gider
    const ack = await syncApi.postEvents([tapped("e2", 2)]);
    expect(ack.duplicates).toEqual(["e2"]);
    await flushOutbox();
    expect(mockState.sync.words.get("en:u-1")?.word.taps).toBe(2);
  });

  it("500'den fazla olayı tek pakette reddeder", async () => {
    const events = Array.from({ length: 501 }, (_, index) => tapped(`e${index}`, 1));
    await expect(syncApi.postEvents(events)).rejects.toMatchObject({ status: 413 });
  });
});

describe("iki cihaz birleşmesi (sunucu kuralı)", () => {
  it("sayaçlar toplanır, sıra farkı sonucu değiştirmez", () => {
    const deviceA = [tapped("a1", 1), seen("a2", 2)];
    const deviceB = [tapped("b1", 3), seen("b2", 4), seen("b3", 5)];
    const one = replayWord("en", [...deviceA, ...deviceB]);
    const other = replayWord("en", [...deviceB, ...deviceA]);
    expect(one).toEqual(other);
    expect(one).toMatchObject({ taps: 2, encounters: 2, status: "learning" });
  });

  it("elle seçilen durum otomatik kurallardan üstündür, iki elle seçimden en son occurredAt kazanır", () => {
    const manual = replayWord("en", [marked("m1", 2, "known"), tapped("t1", 5)]);
    expect(manual).toMatchObject({ status: "known", manuallySet: true, taps: 1 });
    const latest = replayWord("en", [marked("m2", 9, "learning"), marked("m1", 2, "known")]);
    expect(latest.status).toBe("learning");
  });

  it("diğer cihazın değişikliği senkronda yerele yazılır, ikinci çekişte yeni değişiklik yoktur", async () => {
    await syncApi.postEvents([tapped("b1", 1), marked("b2", 2, "known")]); // diğer cihaz
    expect(await getUserWord("en", "u-1")).toBeNull();
    expect((await pullChanges()).changed).toBe(true);
    expect(await getUserWord("en", "u-1")).toMatchObject({ status: "known", manuallySet: true, taps: 1 });
    expect((await pullChanges()).changed).toBe(false);
  });
});

describe("yerelle birleştirme", () => {
  const word = (updatedAt: string): UserWord => ({
    language: "en", unitId: "u-1", unitType: "lemma", text: "x", status: "learning", encounters: 0, taps: 1,
    manuallySet: false, firstSeenAt: at(0), lastSeenAt: updatedAt, updatedAt,
  });
  it("yerelde daha yeni kelime sunucudakiyle ezilmez", () => {
    expect(mergeWord(word(at(9)), word(at(3)))).toBeNull();
    expect(mergeWord(word(at(3)), word(at(9)))?.updatedAt).toBe(at(9));
    expect(mergeWord(null, word(at(3)))).not.toBeNull();
  });
  it("bölüm ilerlemesinde yerel dokunulan birimler ve boş alanlar korunur", () => {
    const server: ChapterProgress = {
      chapterId: "c1", startedAt: at(0), finishedAt: at(5), lastSentenceId: null, tapCount: 2, newWordTapCount: 1,
      questionsCorrect: null, questionsTotal: 3, updatedAt: at(5),
    };
    const local: LocalChapterProgress = { ...server, finishedAt: null, lastSentenceId: "s4", questionsCorrect: 2, tappedUnitIds: ["u-1"], updatedAt: at(4) };
    expect(mergeChapter(local, server)).toMatchObject({ finishedAt: at(5), lastSentenceId: "s4", questionsCorrect: 2, tappedUnitIds: ["u-1"] });
    expect(mergeChapter({ ...local, updatedAt: at(9) }, server)).toBeNull();
  });
  it("kitap ilerlemesinde bitirilen bölüm sayısı büyük olan kazanır", () => {
    const local: BookProgress = { storyId: "s", chaptersFinished: 2, finishedAt: null, countsForLevel: false, updatedAt: at(1) };
    expect(mergeBook(local, { ...local, chaptersFinished: 1 })).toBeNull();
    expect(mergeBook(local, { ...local, chaptersFinished: 3, updatedAt: at(2) })).toMatchObject({ chaptersFinished: 3 });
  });
});

describe("önceden indirme ve temizlik", () => {
  const chapter = (index: number, isPublished = true) => ({ id: `c${index}`, index, isPublished }) as ChapterSummary;
  const chapters = [1, 2, 3, 4, 5].map((index) => chapter(index, index !== 5));
  it("okunan son bölümden sonraki iki yayınlanmış bölümü seçer", () => {
    expect(nextChapterIds(chapters, new Set(["c1", "c2"]), 2)).toEqual(["c3", "c4"]);
    expect(nextChapterIds(chapters, new Set(["c3"]), 2)).toEqual(["c4"]);
    expect(nextChapterIds(chapters, new Set(), 2)).toEqual([]);
  });
  it("serinin en yeni yayınlanmış bölümünü seçer", () => {
    expect(newestChapterId(chapters)).toBe("c4");
    expect(newestChapterId([])).toBeNull();
  });
  it("pinlenmemiş ve 30 günden uzun süredir açılmayan bölümleri siler", () => {
    const now = Date.parse("2027-02-15T00:00:00.000Z");
    const old = "2027-01-02T00:00:00.000Z";
    const headers: LocalChapterHeader[] = [
      { id: "old", storyId: "s", pinned: false, downloadedAt: old },
      { id: "pinned", storyId: "s", pinned: true, downloadedAt: old },
      { id: "reopened", storyId: "s", pinned: false, downloadedAt: old },
      { id: "fresh", storyId: "s", pinned: false, downloadedAt: "2027-02-10T00:00:00.000Z" },
    ];
    const progress = new Map([["reopened", "2027-02-01T00:00:00.000Z"]]);
    expect(expiredChapterIds(headers, progress, now)).toEqual(["old"]);
  });
});
