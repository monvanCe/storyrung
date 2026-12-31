import { Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import {
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  model: MeaningCardModel;
  knownAfter: number;
  onKnown: () => void;
  onLearning: () => void;
}

export function MeaningCard({ model, knownAfter, onKnown, onLearning }: Props) {
  const { t } = useTranslation();
  return (
    <Animated.View
      entering={FadeInDown}
      accessibilityLiveRegion="polite"
      style={styles.card}
    >
      <View style={styles.row}>
        <Text style={styles.headword}>{model.headword}</Text>
        <Text variant="caption" color="textMuted">
          {t(
            model.unitType === "phrase"
              ? "wordCard.kindPhrase"
              : "wordCard.kindWord",
          )}
        </Text>
      </View>
      <Text style={styles.meaning}>{model.meaningInSentence}</Text>
      <View style={styles.sentenceBox}>
        <Text variant="label" color="accentDim" style={styles.sentenceLabel}>
          {t("wordCard.inSentence")}
        </Text>
        <Text>{model.sentence}</Text>
      </View>
      {model.note && (
        <Text variant="caption" color="textMuted">
          {model.note}
        </Text>
      )}
      <Text variant="caption" color="textMuted">
        {t("wordCard.progress", { count: model.encounters, total: knownAfter })}
      </Text>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          style={[styles.button, styles.secondary]}
          onPress={onKnown}
        >
          <Text style={styles.buttonLabel}>{t("wordCard.known")}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          style={[styles.button, styles.primary]}
          onPress={onLearning}
        >
          <Text color="onAccent" style={styles.buttonLabel}>
            {t("wordCard.learning")}
          </Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.lg,
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    gap: spacing.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headword: {
    fontFamily: fonts.reading,
    fontSize: fontSizes.headword,
    color: colors.accentHigh,
  },
  meaning: { fontFamily: fonts.display, fontSize: fontSizes.heading },
  sentenceBox: {
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.inputSurface,
    gap: spacing.xs,
  },
  sentenceLabel: { fontSize: fontSizes.micro },
  button: {
    flex: 1,
    minHeight: sizes.touchTarget + 2,
    borderRadius: radii.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: { backgroundColor: colors.accent },
  secondary: { borderWidth: 1, borderColor: colors.cardBorder },
  buttonLabel: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.bodyLarge },
});
