interface UserProfile {
  id: string;
  isAnonymous: boolean;                   // misafir mi
  displayName: string | null;
  level: CefrLevel;                       // targetLanguage için seviye
  levelsByLanguage: Partial<Record<LanguageCode, CefrLevel>>;   // seviye belirlenmiş her hedef dil için seviye; Settings'te dil değiştirirken gösterilir
  nativeLanguage: LanguageCode;           // ana dil: anlamlar ve quiz şıkları bu dilde
  targetLanguage: LanguageCode;           // hedef dil: hikayelerin dili; seviye ve kelime haritası bu dile aittir
  uiLanguage: LanguageCode;               // arayüz dili (tr / en)
  timezone: string;                       // "Europe/Istanbul"
  dailyChapterTime: string | null;        // "08:30" yerel saat; null = bildirim yok
  analyticsConsent: boolean;
  placementDone: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LevelHistoryEntry {
  id: string;
  language: LanguageCode;                 // seviyenin ait olduğu hedef dil
  from: CefrLevel | null;
  to: CefrLevel;
  reason: "placement" | "suggested_up" | "suggested_down" | "manual";
  quizAttemptId: string | null;
  createdAt: string;
}
