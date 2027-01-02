export const configFixture: AppConfig = {
  vocabularyByLevel: { A1: 500, A2: 1400, B1: 2700, B2: 4500 },
  minAppVersion: "1.0.0",
  knownAfterEncounters: 5,
  quotas: {
    free: {
      personalStoriesPerDay: 0,
      activePersonalSeries: 0,
      easierRewritesPerDay: 0,
    },
    premium: {
      personalStoriesPerDay: 2,
      activePersonalSeries: 3,
      easierRewritesPerDay: 5,
    },
  },
  lifetimeTrialStories: 1,
  features: {
    tts: false,
    classics: false,
    characterChat: false,
    pasteText: false,
  },
  defaultLanguages: { native: "tr", target: "en", ui: "tr" },
  supportEmail: "support@example.com",
  privacyPolicyUrl: "https://example.com/privacy",
  termsUrl: "https://example.com/terms",
};

const tr: LanguageOption = {
  code: "tr",
  name: "Türkçe",
  flagEmoji: "🇹🇷",
  script: "Latn",
  direction: "ltr",
};
const en: LanguageOption = {
  code: "en",
  name: "English",
  flagEmoji: "🇬🇧",
  script: "Latn",
  direction: "ltr",
};

export const languagesSingleFixture: LanguagesResponse = {
  native: [tr],
  target: [en],
  ui: [tr, en],
  pairs: [{ native: "tr", target: "en" }],
};

export const languagesMultiFixture: LanguagesResponse = {
  native: [tr, en],
  target: [en, tr],
  ui: [tr, en],
  pairs: [
    { native: "tr", target: "en" },
    { native: "en", target: "tr" },
  ],
};

export function buildProfile(
  selection: LanguageSelection & { uiLanguage: LanguageCode; analyticsConsent?: boolean },
): UserProfile {
  const now = new Date().toISOString();
  return {
    id: "mock-user-1",
    isAnonymous: true,
    displayName: "Ömer",
    level: "A2",
    levelsByLanguage: { en: "A2" },
    nativeLanguage: selection.nativeLanguage,
    targetLanguage: selection.targetLanguage,
    uiLanguage: selection.uiLanguage,
    timezone: "Europe/Istanbul",
    dailyChapterTime: null,
    analyticsConsent: selection.analyticsConsent ?? false,
    placementDone: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function buildMe(profile: UserProfile): MeResponse {
  const now = new Date().toISOString();
  return {
    profile,
    entitlement: {
      plan: "free",
      source: "none",
      productId: null,
      isTrial: false,
      expiresAt: null,
      willRenew: false,
      updatedAt: now,
    },
    quota: {
      day: now.slice(0, 10),
      personalStoriesLeft: 0,
      easierRewritesLeft: 0,
      activePersonalSeries: 0,
      lifetimeTrialStoriesLeft: configFixture.lifetimeTrialStories,
      resetAt: now,
    },
    linkedProviders: [],
    stats: { booksFinished: 3, knownWords: 1462, learningWords: 38, newWordsThisWeek: 21, readingMinutes: 186, lastBookKnownRatio: 0.96 },
  };
}
