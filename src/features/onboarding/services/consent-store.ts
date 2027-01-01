import { getMeta, setMeta } from "@/core/shared/db";

// Analitik izni hesap açılana kadar cihazda tutulur.
export async function saveAnalyticsConsent(consent: boolean): Promise<void> {
  await setMeta("analyticsConsent", consent ? "1" : "0");
}

export async function readAnalyticsConsent(): Promise<boolean> {
  return (await getMeta("analyticsConsent")) === "1";
}
