import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { localizedText } from "../utils/localized";

interface Props {
  category: Category;
  onPress: () => void;
}

// Kategori hapı: "Yakında" kategoriler sıcak çerçeve ve rozetle gösterilir, yine de açılır.
export function CategoryChip({ category, onPress }: Props) {
  const { t, language } = useTranslation();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.chip, category.isComingSoon && styles.soon]}
    >
      <Text style={styles.label}>{localizedText(category.title, language)}</Text>
      {category.isComingSoon && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{t("card.comingSoon")}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  soon: { borderColor: colors.accentBorder, backgroundColor: colors.surfaceMuted },
  label: { fontSize: 14 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.accentSurface },
  badgeText: { fontSize: 10, fontFamily: fonts.uiSemiBold, color: colors.accentHigh },
});
