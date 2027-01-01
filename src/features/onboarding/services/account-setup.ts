import { createGuest, getMe } from "@/core/shared/api";
import { setMeta } from "@/core/shared/db";
import { getUiLanguage } from "@/core/localization";
import { readAnalyticsConsent } from "./consent-store";

// Misafir hesabı açar; Welcome'da seçilen analitik izni istekle birlikte backend'e gider.
export async function createAccount(selection: LanguageSelection): Promise<MeResponse> {
  const analyticsConsent = await readAnalyticsConsent();
  await createGuest({ ...selection, uiLanguage: getUiLanguage(), analyticsConsent });
  await setMeta("onboardingDone", "0");
  return getMe();
}
