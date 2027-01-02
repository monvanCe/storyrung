import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Screen, Text, Toggle } from "@/core/shared/ui";
import { useAccountSetup } from "../hooks/use-account-setup";
import { readAnalyticsConsent, saveAnalyticsConsent } from "../services/consent-store";
import { decideLanguageStep } from "../utils/language-step";
import { WelcomeScene } from "./welcome-scene";

export function WelcomeScreen() {
  const { t } = useTranslation();
  const { languages, appConfig } = useSession();
  const { start, busy } = useAccountSetup();
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    readAnalyticsConsent().then(setConsent);
  }, []);

  const toggle = (value: boolean) => {
    setConsent(value);
    saveAnalyticsConsent(value);
  };

  const begin = () => {
    if (!languages || !appConfig) return;
    const step = decideLanguageStep(languages, appConfig.defaultLanguages);
    if (step.skip) start({ nativeLanguage: step.native, targetLanguage: step.target });
    else router.push("/language");
  };

  return (
    <Screen backgroundColor={colors.nav} background="none">
      <WelcomeScene />
      <View style={styles.copy}>
        <Text style={styles.title}>Storyrung</Text>
        <Text style={styles.tagline}>{t("welcome.tagline")}</Text>
        <Text style={styles.body}>{t("welcome.body")}</Text>
      </View>
      <View style={styles.consent}>
        <View style={styles.consentText}>
          <Text style={styles.consentTitle}>{t("welcome.analyticsTitle")}</Text>
          <Text style={styles.consentBody}>{t("welcome.analyticsBody")}</Text>
        </View>
        <Toggle value={consent} onValueChange={toggle} accessibilityLabel={t("welcome.analyticsTitle")} />
      </View>
      <View style={styles.footer}>
        <Button label={t("welcome.start")} onPress={begin} loading={busy} disabled={!languages} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  copy: { paddingTop: 24, paddingHorizontal: 28, gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 40, letterSpacing: 0.3, lineHeight: 48 },
  tagline: { fontSize: 17, lineHeight: 25.5, color: colors.textSoft },
  body: { fontSize: 14, lineHeight: 21, color: colors.textMuted },
  consent: {
    marginTop: 16,
    marginHorizontal: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  consentText: { flex: 1, gap: 2 },
  consentTitle: { fontFamily: fonts.uiSemiBold, fontSize: 14 },
  consentBody: { fontSize: 12, lineHeight: 16.8, color: colors.textMuted },
  footer: { marginTop: "auto", paddingHorizontal: 20, paddingBottom: 30 },
});
