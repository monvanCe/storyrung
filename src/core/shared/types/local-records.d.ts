interface LocalChapterRecord {
  id: string;
  storyId: string;
  contentVersion: number;
  json: string;                 // Chapter JSON
  downloadedAt: string;
  sizeBytes: number;
  pinned: boolean;              // kullanıcı "çevrimdışı sakla" dedi mi
  glossLanguage: LanguageCode;  // saklanan anlamların dili; ana dil değişince yeniden indirilir
  language: LanguageCode;       // bölümün dili; yerel listeler profildeki hedef dile göre süzülür
  etag: string | null;         // sunucunun ETag değeri; yeniden doğrulamada If-None-Match olarak gider
}

// Yerel bölüm kaydının üstbilgisi (JSON'suz).
interface LocalChapterHeader {
  id: string;
  storyId: string;
  pinned: boolean;
  downloadedAt: string;
}

interface LocalMeta {
  key: "lastSyncAt" | "deviceId" | "schemaVersion" | "onboardingDone" | "analyticsConsent" | "levelsByLanguage";
  value: string;
}

// Sunucudaki ChapterProgress'e ek olarak, bölümde dokunulan birimleri yerelde tutar (sunucuya gitmez).
interface LocalChapterProgress extends ChapterProgress {
  tappedUnitIds: string[];
}
