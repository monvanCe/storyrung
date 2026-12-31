import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { localizedText } from "../utils/localized";

interface Props {
  category: Category;
  onPress: () => void;
}

export function CategoryChip({ category, onPress }: Props) {
  const { t, language } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.chip, category.isComingSoon && styles.soon]}
    >
      <Text>{localizedText(category.title, language)}</Text>
      {category.isComingSoon && (
        <View style={styles.badge}>
          <Text variant="caption" color="accentHigh" style={styles.badgeText}>
            {t("card.comingSoon")}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm - 2,
    minHeight: 40,
    paddingHorizontal: spacing.md + 2,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  soon: { backgroundColor: colors.surfaceMuted },
  badge: {
    paddingHorizontal: spacing.sm - 2,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSurface,
  },
  badgeText: { fontSize: fontSizes.micro },
});
