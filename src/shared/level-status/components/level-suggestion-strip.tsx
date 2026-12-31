import { router } from "expo-router";
import { Pressable, StyleSheet } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  status: LevelStatus | undefined;
}

// Seviye önerisi şeridi: yalnızca öneri varsa görünür; yargılamayan dil kullanır.
export function LevelSuggestionStrip({ status }: Props) {
  const { t } = useTranslation();
  if (!status || status.suggestion === "none" || !status.targetLevel)
    return null;
  const up = status.suggestion === "up";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(up ? "/level/up" : "/level/down")}
      style={styles.strip}
    >
      <Text style={styles.text}>
        {t(up ? "levelStatus.up" : "levelStatus.down", {
          level: status.targetLevel,
        })}
      </Text>
      <Text color="accent">{t("levelStatus.action")}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    minHeight: 48,
    padding: spacing.md + 2,
    borderRadius: radii.lg - 2,
    backgroundColor: colors.accentSurface,
  },
  text: { flex: 1 },
});
