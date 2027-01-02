import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, screenBackgrounds } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { localizedText } from "@/shared/categories";

interface Props {
  category: Category;
  level: CefrLevel;
}

// Kategori kartı: tür etiketi, ad, açıklama ve sayı satırı.
export function CategoryCard({ category, level }: Props) {
  const { t, language } = useTranslation();
  const label = category.isComingSoon
    ? t("category.kindSoon")
    : t(category.kind === "genre" ? "category.kindGenre" : "category.kindCollection");
  const counts = category.isComingSoon
    ? t("category.nextRelease")
    : category.seriesCount > 0
      ? t("category.counts", { level, stories: category.storyCount, series: category.seriesCount })
      : t("category.countsStories", { level, stories: category.storyCount });
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.name}>{localizedText(category.title, language)}</Text>
      {category.description && <Text style={styles.description}>{localizedText(category.description, language)}</Text>}
      <Text style={styles.counts}>{counts}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 16,
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
    backgroundColor: colors.surface,
    backgroundImage: screenBackgrounds.categoryCard,
  },
  label: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.accentDim },
  name: { fontFamily: fonts.display, fontSize: 26, lineHeight: 29.9 },
  description: { fontSize: 14, lineHeight: 21, color: colors.chipText },
  counts: { fontSize: 12, color: colors.textMuted },
});
