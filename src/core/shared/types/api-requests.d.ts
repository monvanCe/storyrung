interface LinkIdentityRequest {
  provider: AuthProvider;
  idToken: string;
  nonce: string | null;                  // Apple için
  authorizationCode: string | null;      // Apple: sunucunun token iptali yapabilmesi için
  fullName: string | null;               // Apple yalnızca ilk girişte verir
}

interface SignInRequest extends LinkIdentityRequest {
  mergeGuestProgress: boolean;           // misafir ilerlemesi mevcut hesaba aktarılsın mı
}

interface UpdateMeRequest {
  displayName?: string | null;
  uiLanguage?: LanguageCode;             // GET /v1/languages → ui listesinden
  nativeLanguage?: LanguageCode;         // native listesinden
  targetLanguage?: LanguageCode;         // target listesinden; pairs içinde olmalı
  timezone?: string;
  dailyChapterTime?: string | null;      // "08:30" ya da null (bildirim kapalı)
  analyticsConsent?: boolean;
}

interface LanguageSelection {
  nativeLanguage: LanguageCode;
  targetLanguage: LanguageCode;
}

interface GuestRequest extends LanguageSelection {
  uiLanguage: LanguageCode;
  analyticsConsent: boolean;             // Welcome'daki seçim; hesap açılana kadar cihazda tutulur
}

interface PlacementRequest {
  shownLemmaIds: string[];
  tappedLemmaIds: string[];              // bilinmeyen diye dokunulanlar
  selfSelectedLevel: CefrLevel | null;   // "Seviyemi biliyorum" ile seçilen seviye; doluysa iki liste boş gönderilir ve seviye bu olur
}

interface CreateStoryRequest {
  genre: Genre;
  length: StoryLength;
  characters: StoryCharacter[];          // en fazla 4
  idea: string | null;                   // en fazla 300 karakter
  weaveUnitIds: string[];                // en fazla 10
  asSeries: boolean;
  continueFromSeriesId: string | null;   // kütüphane serisini kişisel olarak sürdür
}

interface UpdateSeriesRequest {
  status: "active" | "paused" | "finished";
}

interface FeedbackRequest {
  kind: "bug" | "idea" | "content" | "other";
  message: string;                       // en fazla 2.000 karakter
  screen: string | null;                 // hangi ekrandan gönderildi (rota adı)
  replyEmail: string | null;             // kullanıcı cevap isterse; zorunlu değil
  appVersion: string;
  platform: "ios" | "android";
  osVersion: string;
  deviceModel: string | null;
}

interface ReportRequest {
  chapterId: string;
  sentenceId: string | null;
  reason: "inappropriate" | "wrong_meaning" | "too_hard" | "other";
  note: string | null;                   // en fazla 500 karakter
}

interface QuizRequest {
  targetLevel: CefrLevel;
}

interface QuizSubmitRequest {
  answers: { lemmaId: string; chosenIndex: number }[];
}

interface LevelChangeRequest {
  to: CefrLevel;
  reason: "suggested_up" | "suggested_down" | "manual";
  quizAttemptId: string | null;
}

interface SyncEventsRequest {
  events: SyncEventInput[];              // en fazla 500
}

interface RegisterDeviceRequest {
  platform: "ios" | "android";
  expoPushToken: string | null;
  appVersion: string;
  locale: string;
}
