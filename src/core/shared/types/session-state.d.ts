interface SessionState {
  userId: string | null;
  isAnonymous: boolean;
  linkedProviders: ("apple" | "google")[];
  level: CefrLevel;
  plan: Plan;
  uiLanguage: LanguageCode;
  nativeLanguage: LanguageCode;
  targetLanguage: LanguageCode;
  isOnline: boolean;
}
