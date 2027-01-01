import { router } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Switch, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { colors, radii, spacing } from "@/core/shared/theme";
import { Button, DynamicSvg, Screen, Text } from "@/core/shared/ui";
import { WELCOME_LADDER } from "../consts/onboarding";
import { useAccountSetup } from "../hooks/use-account-setup";
import { readAnalyticsConsent, saveAnalyticsConsent } from "../services/consent-store";
import { decideLanguageStep, skipsLanguageScreen } from "../utils/language-step";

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
    if (skipsLanguageScreen(step)) start({ nativeLanguage: step.native, targetLanguage: step.target });
    else router.push("/language");
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <DynamicSvg paths={WELCOME_LADDER} size={120} viewBox="0 0 34 40" color={colors.accent} strokeWidth={1.5} />
      </View>
      <View style={styles.copy}>
        <Text variant="display">Storyrung</Text>
        <Text style={styles.tagline}>{t("welcome.tagline")}</Text>
        <Text variant="body" color="textMuted">
          {t("welcome.body")}
        </Text>
      </View>
      <View style={styles.consent}>
        <View style={styles.consentText}>
          <Text style={styles.consentTitle}>{t("welcome.analyticsTitle")}</Text>
          <Text variant="caption" color="textMuted">
            {t("welcome.analyticsBody")}
          </Text>
        </View>
        <Switch
          value={consent}
          onValueChange={toggle}
          accessibilityLabel={t("welcome.analyticsTitle")}
          trackColor={{ false: colors.segment, true: colors.accentDim }}
          thumbColor={consent ? colors.accent : colors.textMuted}
        />
      </View>
      <View style={styles.footer}>
        <Button label={t("welcome.start")} onPress={begin} loading={busy} disabled={!languages} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: "center", justifyContent: "center" },
  copy: { paddingHorizontal: spacing.xl, gap: spacing.md },
  tagline: { fontSize: 17, lineHeight: 26 },
  consent: {
    margin: spacing.lg,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  consentText: { flex: 1, gap: spacing.xs / 2 },
  consentTitle: { fontWeight: "600" },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
