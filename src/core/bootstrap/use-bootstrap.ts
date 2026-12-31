import {
  Fraunces_500Medium,
  Fraunces_600SemiBold,
} from "@expo-google-fonts/fraunces";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  Literata_400Regular,
  Literata_400Regular_Italic,
} from "@expo-google-fonts/literata";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { getUiLanguage, setUiLanguage, useTranslation } from "../localization";
import {
  API_MODE,
  ApiException,
  clearTokens,
  createGuest,
  getConfig,
  getLanguages,
  getMe,
  getTokens,
  onSessionExpired,
  setRequestContext,
} from "../shared/api";
import { getMeta, runMigrations, setMeta } from "../shared/db";
import { useSession } from "../shared/session";
import { uuid } from "../shared/utils";

SplashScreen.preventAutoHideAsync();

async function loadDeviceId(): Promise<string> {
  const existing = await getMeta("deviceId");
  if (existing) return existing;
  const created = uuid();
  await setMeta("deviceId", created);
  return created;
}

export function useBootstrap(): {
  ready: boolean;
  failed: boolean;
  retry: () => void;
} {
  const { language } = useTranslation();
  const { setMe, setAppData, setOnline, clearSession } = useSession();
  const [fontsLoaded] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    Literata_400Regular,
    Literata_400Regular_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const [initDone, setInitDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setRequestContext({ language });
  }, [language]);

  useEffect(() => onSessionExpired(clearSession), [clearSession]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setFailed(false);
      try {
        runMigrations();
        const deviceId = await loadDeviceId();
        setRequestContext({
          deviceId,
          appVersion: Constants.expoConfig?.version ?? "0.0.0",
          language: getUiLanguage(),
        });

        const [config, languages] = await Promise.all([
          getConfig(),
          getLanguages(),
        ]);
        if (cancelled) return;
        setAppData(config, languages);

        const guest = () =>
          createGuest({
            nativeLanguage: config.defaultLanguages.native,
            targetLanguage: config.defaultLanguages.target,
            uiLanguage: getUiLanguage(),
            analyticsConsent: false,
          });
        let hasSession = (await getTokens()) !== null;
        if (!hasSession && API_MODE === "mock") {
          await guest();
          hasSession = true;
        }
        if (hasSession) {
          let me: MeResponse;
          try {
            me = await getMe();
          } catch (error) {
            // Mock sunucunun belleği sayfa yenilenince sıfırlanır; saklı belirteç artık geçersizdir.
            if (
              API_MODE !== "mock" ||
              !(error instanceof ApiException) ||
              error.code !== "UNAUTHORIZED"
            )
              throw error;
            await clearTokens();
            await guest();
            me = await getMe();
          }
          if (cancelled) return;
          setUiLanguage(me.profile.uiLanguage);
          setMe(me);
        }
      } catch (error) {
        if (error instanceof ApiException && error.code === "NETWORK")
          setOnline(false);
        else if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setInitDone(true);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [attempt, setAppData, setMe, setOnline]);

  const ready = fontsLoaded && initDone;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  const retry = useCallback(() => {
    setInitDone(false);
    setAttempt((value) => value + 1);
  }, []);

  return { ready, failed, retry };
}
