import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { BOOKS_PER_RUNG, LadderStack } from "@/shared/ladder";

interface Props {
  level: CefrLevel;
  filled: number;
}

export function LadderCard({ level, filled }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.card}>
      <LadderStack
        level={level}
        filled={filled}
        accessibilityLabel={t("home.ladderLabel", {
          level,
          filled,
          total: BOOKS_PER_RUNG,
        })}
      />
      <View style={styles.text}>
        <Text variant="label" color="textMuted">
          {t("home.ladder")}
        </Text>
        <Text style={styles.level}>{level}</Text>
        <Text>{t("home.ladderBooks", { filled })}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, gap: spacing.sm - 2 },
  level: {
    fontFamily: fonts.display,
    fontSize: fontSizes.display,
    color: colors.accent,
  },
});
