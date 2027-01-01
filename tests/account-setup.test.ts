import { getMe, clearTokens } from "@/core/shared/api";
import { resetMock } from "@/core/shared/api/mock/controls";
import { createAccount } from "@/features/onboarding/services/account-setup";
import { saveAnalyticsConsent } from "@/features/onboarding/services/consent-store";

jest.mock("expo-localization", () => ({ getLocales: () => [{ languageCode: "tr" }] }));
jest.mock("expo-secure-store", () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: async (key: string) => store.get(key) ?? null,
    setItemAsync: async (key: string, value: string) => void store.set(key, value),
    deleteItemAsync: async (key: string) => void store.delete(key),
  };
});
jest.mock("@/core/shared/db", () => {
  const meta = new Map<string, string>();
  return {
    readSetting: () => null,
    writeSetting: () => undefined,
    getMeta: async (key: string) => meta.get(key) ?? null,
    setMeta: async (key: string, value: string) => void meta.set(key, value),
  };
});

const selection = { nativeLanguage: "tr", targetLanguage: "en" };

beforeEach(async () => {
  resetMock();
  await clearTokens();
});

describe("analitik izni", () => {
  it("Welcome'da açılan izin hesap açılışında guest gövdesiyle gider", async () => {
    await saveAnalyticsConsent(true);
    const me = await createAccount(selection);
    expect(me.profile.analyticsConsent).toBe(true);
  });

  it("izin verilmediyse kapalı gider", async () => {
    await saveAnalyticsConsent(false);
    const me = await createAccount(selection);
    expect(me.profile.analyticsConsent).toBe(false);
    expect((await getMe()).profile.analyticsConsent).toBe(false);
  });
});
