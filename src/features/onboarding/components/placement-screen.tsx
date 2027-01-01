import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, fontSizes, radii, sizes, spacing } from "@/core/shared/theme";
import { Button, DynamicSvg, Screen, Text } from "@/core/shared/ui";
import { LEVEL_WORD_ESTIMATE, WELCOME_LADDER } from "../consts/onboarding";
import { usePlacement } from "../hooks/use-placement";
import { LevelSheet } from "./level-sheet";
import { StepBar } from "./step-bar";

export function PlacementScreen() {
  const { t, language } = useTranslation();
  const placement = usePlacement();
  const [picking, setPicking] = useState(false);
  const line = placement.lines[placement.lineIndex] ?? [];

  return (
    <Screen>
      <View style={styles.top}>
        <StepBar current={2} total={3} />
        <Pressable accessibilityRole="button" onPress={() => setPicking(true)} style={styles.self}>
          <Text color="accent" style={styles.selfLabel}>
            {t("onboarding.selfLevel")}
          </Text>
        </Pressable>
      </View>
      <View style={styles.copy}>
        <Text variant="heading" style={styles.title}>
          {t("onboarding.title")}
        </Text>
        <Text color="textMuted">{t("onboarding.subtitle")}</Text>
      </View>

      {placement.loading && <Text style={styles.centered}>{t("common.loading")}</Text>}
      {placement.failed && (
        <View style={styles.centeredBlock}>
          <Text>{t("error.NETWORK")}</Text>
          <Button label={t("common.retry")} onPress={() => placement.retry()} />
        </View>
      )}
      {line.length > 0 && (
        <>
          <View style={styles.card}>
            {line.map((item) => {
              const unknown = placement.tapped.has(item.lemmaId);
              return (
                <Pressable
                  key={item.lemmaId}
                  accessibilityRole="button"
                  accessibilityState={{ selected: unknown }}
                  onPress={() => placement.toggle(item.lemmaId)}
                  style={[styles.word, unknown && styles.wordUnknown]}
                >
                  <Text style={[styles.wordText, unknown && styles.wordTextUnknown]}>{item.text}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text variant="caption" color="textMuted" style={styles.progress}>
            {t("onboarding.progress", {
              current: placement.lineIndex + 1,
              total: placement.lines.length,
              taps: placement.tapped.size,
            })}
          </Text>
          <View style={styles.guess}>
            <DynamicSvg paths={WELCOME_LADDER} size={40} viewBox="0 0 34 40" color={colors.accent} strokeWidth={2} />
            <View style={styles.guessText}>
              <Text variant="label" color="textMuted" style={styles.guessLabel}>
                {t("onboarding.guessLabel")}
              </Text>
              <Text style={styles.guessValue}>
                {t("onboarding.guess", {
                  level: placement.guess,
                  words: LEVEL_WORD_ESTIMATE[placement.guess].toLocaleString(language),
                })}
              </Text>
            </View>
          </View>
        </>
      )}

      <View style={styles.footer}>
        <Button
          label={t("onboarding.next")}
          loading={placement.busy && !picking}
          disabled={line.length === 0}
          onPress={placement.next}
        />
      </View>
      <LevelSheet
        visible={picking}
        busy={placement.busy}
        onClose={() => setPicking(false)}
        onStart={placement.finish}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  self: { minHeight: sizes.touchTarget, justifyContent: "center" },
  selfLabel: { fontFamily: fonts.uiMedium },
  copy: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.sm + 2 },
  title: { fontSize: 28 },
  card: {
    margin: spacing.lg,
    marginTop: spacing.xl,
    padding: spacing.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.segment,
    backgroundColor: colors.surface,
  },
  word: {
    minHeight: sizes.touchTarget,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
    borderRadius: radii.md,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  wordUnknown: { borderBottomColor: colors.accent, backgroundColor: colors.accentSurface },
  wordText: { fontFamily: fonts.reading, fontSize: fontSizes.bodyLarge + 3 },
  wordTextUnknown: { color: colors.accentHigh },
  guess: {
    margin: spacing.lg,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.accentDim,
    backgroundColor: colors.surfaceRaised,
  },
  guessText: { gap: 3 },
  guessLabel: { textTransform: "none", letterSpacing: 0 },
  guessValue: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.bodyLarge },
  progress: { marginHorizontal: spacing.xl },
  centered: { textAlign: "center", marginTop: spacing.xxl },
  centeredBlock: { alignItems: "center", gap: spacing.lg, marginTop: spacing.xxl },
  footer: { marginTop: "auto", paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
});
