import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { colors, fonts } from "@/core/shared/theme";
import { Button, DynamicSvg, Screen, Text } from "@/core/shared/ui";
import { WELCOME_LADDER } from "../consts/onboarding";
import { usePlacement } from "../hooks/use-placement";
import { LanternCone } from "./lantern-cone";
import { LevelSheet } from "./level-sheet";
import { SentenceCard } from "./sentence-card";
import { StepBar } from "./step-bar";

export function PlacementScreen() {
  const { t, language } = useTranslation();
  const { appConfig } = useSession();
  const placement = usePlacement();
  const [picking, setPicking] = useState(false);
  const sentence = placement.sentences[placement.lineIndex];
  const words = appConfig?.vocabularyByLevel[placement.guess] ?? 0;

  return (
    <Screen backgroundColor={colors.background} background="none">
      <View style={styles.top}>
        <StepBar current={2} total={3} />
        <Pressable accessibilityRole="button" onPress={() => setPicking(true)} style={styles.self}>
          <Text color="accent" style={styles.selfLabel}>
            {t("onboarding.selfLevel")}
          </Text>
        </Pressable>
      </View>
      <View style={styles.cone}>
        <LanternCone />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{t("onboarding.title")}</Text>
        <Text style={styles.subtitle}>{t("onboarding.subtitle")}</Text>
      </View>

      {placement.loading && <Text style={styles.centered}>{t("common.loading")}</Text>}
      {placement.failed && (
        <View style={styles.centeredBlock}>
          <Text>{t("error.NETWORK")}</Text>
          <Button label={t("common.retry")} onPress={() => placement.retry()} />
        </View>
      )}
      {sentence && (
        <>
          <SentenceCard key={sentence.id} sentence={sentence} tapped={placement.tapped} onToggle={placement.toggle} />
          <Text style={styles.progress}>
            {t("onboarding.progress", {
              current: placement.lineIndex + 1,
              total: placement.sentences.length,
              taps: placement.tapped.size,
            })}
          </Text>
          <View style={styles.guess}>
            <DynamicSvg paths={WELCOME_LADDER} size={40} viewBox="0 0 34 40" color={colors.accent} strokeWidth={2} />
            <View style={styles.guessText}>
              <Text style={styles.guessLabel}>{t("onboarding.guessLabel")}</Text>
              <Text style={styles.guessValue}>
                {t("onboarding.guess", { level: placement.guess, words: words.toLocaleString(language) })}
              </Text>
            </View>
          </View>
        </>
      )}

      <View style={styles.footer}>
        <Button label={t("onboarding.next")} loading={placement.busy && !picking} disabled={!sentence} onPress={placement.next} />
        <Pressable accessibilityRole="button" onPress={() => setPicking(true)} style={styles.self}>
          <Text color="accent" style={styles.selfLabel}>
            {t("onboarding.selfLevel")}
          </Text>
        </Pressable>
      </View>
      <LevelSheet visible={picking} busy={placement.busy} onClose={() => setPicking(false)} onStart={placement.finish} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 26, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  self: { minHeight: 44, justifyContent: "center", alignItems: "center" },
  selfLabel: { fontFamily: fonts.uiMedium, fontSize: 14 },
  cone: { height: 170, marginTop: 4 },
  copy: { paddingHorizontal: 24, gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32.2 },
  subtitle: { fontSize: 15, lineHeight: 22.5, color: colors.textMuted },
  progress: { marginTop: 10, marginHorizontal: 24, fontSize: 13, color: colors.textMuted },
  guess: {
    marginTop: 18,
    marginHorizontal: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: colors.guess,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  guessText: { gap: 3 },
  guessLabel: { fontSize: 13, color: colors.textMuted },
  guessValue: { fontFamily: fonts.uiSemiBold, fontSize: 16 },
  centered: { textAlign: "center", marginTop: 40 },
  centeredBlock: { alignItems: "center", gap: 16, marginTop: 40 },
  footer: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30, gap: 6 },
});
