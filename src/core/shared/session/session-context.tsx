import { createContext, useCallback, useMemo, useState, type ReactNode } from "react";

export interface SessionValue {
  state: SessionState;
  entitlement: Entitlement | null;
  quota: QuotaStatus | null;
  appConfig: AppConfig | null;
  languages: LanguagesResponse | null;
  onboardingDone: boolean;
  setOnboardingDone: (done: boolean) => void;
  setMe: (me: MeResponse, isOnline?: boolean) => void;
  setAppData: (appConfig: AppConfig, languages: LanguagesResponse) => void;
  setOnline: (isOnline: boolean) => void;
  clearSession: () => void;
}

const emptyState: SessionState = {
  userId: null,
  isAnonymous: true,
  linkedProviders: [],
  level: "A1",
  plan: "free",
  uiLanguage: "en",
  nativeLanguage: "en",
  targetLanguage: "en",
  isOnline: true,
};

export const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>(emptyState);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [quota, setQuota] = useState<QuotaStatus | null>(null);
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);
  const [languages, setLanguages] = useState<LanguagesResponse | null>(null);
  const [onboardingDone, setOnboardingDone] = useState(false);

  const setMe = useCallback((me: MeResponse, isOnline = true) => {
    setState({
      userId: me.profile.id,
      isAnonymous: me.profile.isAnonymous,
      linkedProviders: me.linkedProviders,
      level: me.profile.level,
      plan: me.entitlement.plan,
      uiLanguage: me.profile.uiLanguage,
      nativeLanguage: me.profile.nativeLanguage,
      targetLanguage: me.profile.targetLanguage,
      isOnline,
    });
    setEntitlement(me.entitlement);
    setQuota(me.quota);
  }, []);

  const setAppData = useCallback((config: AppConfig, languageList: LanguagesResponse) => {
    setAppConfig(config);
    setLanguages(languageList);
  }, []);

  const setOnline = useCallback((isOnline: boolean) => {
    setState((previous) => ({ ...previous, isOnline }));
  }, []);

  const clearSession = useCallback(() => {
    setState((previous) => ({ ...emptyState, isOnline: previous.isOnline }));
    setEntitlement(null);
    setQuota(null);
  }, []);

  const value = useMemo<SessionValue>(
    () => ({ state, entitlement, quota, appConfig, languages, onboardingDone, setOnboardingDone, setMe, setAppData, setOnline, clearSession }),
    [state, entitlement, quota, appConfig, languages, onboardingDone, setMe, setAppData, setOnline, clearSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
