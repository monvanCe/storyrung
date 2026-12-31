import { ApiException } from "@/core/shared/api/api-exception";
import { http, onSessionExpired, send } from "@/core/shared/api/http-client";
import { expireMockAccessTokens, failNext, resetMock } from "@/core/shared/api/mock/controls";
import { clearTokens, getTokens } from "@/core/shared/api/token-store";
import { createGuest } from "@/core/shared/api/auth-api";

jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => store.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void store.set(key, value),
    deleteItemAsync: async (key: string) => void store.delete(key),
  };
});

const selection = { nativeLanguage: "tr", targetLanguage: "en", uiLanguage: "tr", analyticsConsent: false };

beforeEach(async () => {
  resetMock();
  await clearTokens();
});

describe("http-client", () => {
  it("guest oturumu açar ve /me cevabını döner", async () => {
    await createGuest(selection);
    const me = await http.get<MeResponse>("/me");
    expect(me.profile.targetLanguage).toBe("en");
    expect(me.entitlement.plan).toBe("free");
  });

  it("401 alınca bir kez refresh eder ve isteği tekrarlar", async () => {
    await createGuest(selection);
    const before = await getTokens();
    expireMockAccessTokens();
    const me = await http.get<MeResponse>("/me");
    const after = await getTokens();
    expect(me.profile.id).toBe("mock-user-1");
    expect(after?.accessToken).not.toBe(before?.accessToken);
  });

  it("refresh de başarısızsa tokenları siler ve oturum bitti olayı yayar", async () => {
    await createGuest(selection);
    expireMockAccessTokens();
    failNext({ status: 401, code: "UNAUTHORIZED" });
    failNext({ status: 401, code: "UNAUTHORIZED" });
    const expired = jest.fn();
    const off = onSessionExpired(expired);
    await expect(http.get("/me")).rejects.toMatchObject({ code: "UNAUTHORIZED", status: 401 });
    off();
    expect(expired).toHaveBeenCalledTimes(1);
    expect(await getTokens()).toBeNull();
  });

  it("ApiError gövdesini ApiException olarak ayrıştırır", async () => {
    failNext({ status: 429, code: "QUOTA_EXCEEDED", resetAt: "2026-12-31T21:00:00Z" });
    const error = await http.get("/config", { auth: false }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiException);
    expect(error).toMatchObject({ status: 429, code: "QUOTA_EXCEEDED", resetAt: "2026-12-31T21:00:00Z" });
  });

  it("Retry-After başlığını okur", async () => {
    failNext({ status: 429, code: "RATE_LIMITED", retryAfterSec: 7 });
    await expect(http.get("/config", { auth: false })).rejects.toMatchObject({
      code: "RATE_LIMITED",
      retryAfterSec: 7,
    });
  });

  it("bilinmeyen uç 404 NOT_FOUND döner", async () => {
    await createGuest(selection);
    await expect(http.get("/nope")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("bölüm ETag ile gelir, aynı ETag ile 304 döner", async () => {
    await createGuest(selection);
    const first = await send<Chapter>("GET", "/chapters/mock-chapter-lantern-1");
    expect(first.data?.paragraphs.length).toBeGreaterThan(0);
    expect(first.etag).toBeTruthy();
    const second = await send<Chapter>("GET", "/chapters/mock-chapter-lantern-1", {
      ifNoneMatch: first.etag ?? undefined,
    });
    expect(second).toMatchObject({ status: 304, data: null });
  });

  it("kolay sürüm gelir ve kendi id'siyle de açılır; olmayan bölümde 404", async () => {
    await createGuest(selection);
    const easier = await http.get<Chapter>("/chapters/mock-chapter-lantern-1/easier");
    expect(easier).toMatchObject({ variant: "easier", parentChapterId: "mock-chapter-lantern-1" });
    const again = await http.get<Chapter>(`/chapters/${easier.id}`);
    expect(again.id).toBe(easier.id);
    await expect(http.get("/chapters/mock-chapter-lantern-2/easier")).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("bölüm soruları gelir; bildirim 201 döner, geçersiz sebep VALIDATION", async () => {
    await createGuest(selection);
    const chapter = await http.get<Chapter>("/chapters/mock-chapter-lantern-1");
    expect(chapter.questions.length).toBeGreaterThan(0);
    const report = { chapterId: chapter.id, sentenceId: "s1", reason: "too_hard", note: null };
    expect((await http.post<{ id: string }>("/reports", { body: report })).id).toBeTruthy();
    await expect(
      http.post("/reports", { body: { ...report, reason: "bogus" } }),
    ).rejects.toMatchObject({ code: "VALIDATION" });
  });

  it("kategoriler, kütüphane süzgeçleri ve öneriler gelir", async () => {
    await createGuest(selection);
    const { items: categories } = await http.get<{ items: Category[] }>("/categories");
    expect(categories.some((category) => category.isComingSoon)).toBe(true);
    const mystery = await http.get<Page<LibraryItem>>("/library", { query: { categoryId: "cat-mystery" } });
    expect(mystery.items.length).toBeGreaterThan(0);
    const detail = await http.get<CategoryDetail>("/categories/cat-mystery");
    expect(detail.featured.length).toBeLessThanOrEqual(5);
    await expect(http.get("/categories/yok")).rejects.toMatchObject({ code: "NOT_FOUND" });
    const { items: recommendations } = await http.get<{ items: RecommendationItem[] }>("/recommendations");
    expect(recommendations[0].reason).toBe("continue");
  });

  it("seri takip edilir ve bırakılır; seri bölümü okunabilir", async () => {
    await createGuest(selection);
    expect((await http.get<SeriesDetail>("/series/mock-series-mars")).following).toBe(false);
    await http.post("/series/mock-series-mars/follow");
    expect((await http.get<SeriesDetail>("/series/mock-series-mars")).following).toBe(true);
    await http.delete("/series/mock-series-mars/follow");
    expect((await http.get<SeriesDetail>("/series/mock-series-mars")).following).toBe(false);
    const chapter = await http.get<Chapter>("/chapters/mock-series-mars-ch3");
    expect(chapter.storyId).toBe("mock-series-mars");
    const story = await http.get<StoryDetail>("/stories/mock-series-mars");
    expect(story.chapters.filter((item) => item.isPublished)).toHaveLength(3);
  });

  it("seviye durumu varsayılan olarak öneri içermez", async () => {
    await createGuest(selection);
    expect((await http.get<LevelStatus>("/level/status")).suggestion).toBe("none");
  });
});
