interface LocalChapterRecord {
  id: string;
  storyId: string;
  contentVersion: number;
  json: string;                 // Chapter JSON
  downloadedAt: string;
  sizeBytes: number;
  pinned: boolean;              // kullanıcı "çevrimdışı sakla" dedi mi
  glossLanguage: LanguageCode;  // saklanan anlamların dili; ana dil değişince yeniden indirilir
}

interface LocalMeta {
  key: "lastSyncAt" | "deviceId" | "schemaVersion" | "onboardingDone" | "analyticsConsent";
  value: string;
}
