import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, DynamicSvg, Text } from "@/core/shared/ui";
import { localizedText } from "@/shared/categories";
import { FILTER_ICON, KINDS, LEVELS } from "../consts/library";

interface Props {
  categories: Category[];
  categoryId: string | null;
  onCategory: (id: string | null) => void;
  level: CefrLevel;
  onLevel: (level: CefrLevel) => void;
  kind: CatalogKind;
  onKind: (kind: CatalogKind) => void;
  filterOpen: boolean;
  onToggleFilter: () => void;
}

// Katalog üstü: tür çipleri, "Tümü" bağlantısı, filtre düğmesi ve açılan seviye/tür paneli.
export function CatalogControls({ categories, categoryId, onCategory, level, onLevel, kind, onKind, filterOpen, onToggleFilter }: Props) {
  const { t, language } = useTranslation();
  const kindLabel = { all: t("library.kindAll"), story: t("library.kindStory"), series: t("library.kindSeries") };
  const filterText = `${t("library.filter")} · ${level}${kind === "all" ? "" : ` · ${t(kind === "story" ? "library.filterStory" : "library.filterSeries")}`}`;
  const allLink = categoryId ?? categories.find((category) => !category.isComingSoon)?.id;
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipsWrap}>
        <Choice
          label={t("library.all")}
          selected={categoryId === null}
          onPress={() => onCategory(null)}
          style={styles.chip}
          selectedStyle={styles.chipOn}
          labelStyle={styles.chipLabel}
          selectedLabelStyle={styles.chipLabelOn}
        />
        {categories.map((category) => (
          <Choice
            key={category.id}
            label={localizedText(category.title, language)}
            selected={categoryId === category.id}
            onPress={() => onCategory(category.id)}
            style={styles.chip}
            selectedStyle={styles.chipOn}
            labelStyle={styles.chipLabel}
            selectedLabelStyle={styles.chipLabelOn}
          >
            {category.isComingSoon && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t("card.comingSoon")}</Text>
              </View>
            )}
          </Choice>
        ))}
        {allLink && (
          <Pressable accessibilityRole="link" onPress={() => router.push(`/category/${allLink}`)} style={styles.link}>
            <Text style={styles.linkText}>{t("library.seeAll")}</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={styles.filterWrap}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: filterOpen }} onPress={onToggleFilter} style={styles.filter}>
          <DynamicSvg paths={FILTER_ICON} size={14} color={colors.chipText} strokeWidth={2} />
          <Text style={styles.filterText}>{filterText}</Text>
        </Pressable>
      </View>

      {filterOpen && (
        <View style={styles.panel}>
          <Text style={styles.panelLabel}>{t("library.level")}</Text>
          <View style={styles.optionRow}>
            {LEVELS.map((option) => (
              <View key={option} style={styles.optionSlot}>
                <Choice
                  label={option}
                  selected={option === level}
                  onPress={() => onLevel(option)}
                  style={styles.option}
                  selectedStyle={styles.chipOn}
                  labelStyle={styles.levelLabel}
                  selectedLabelStyle={styles.chipLabelOn}
                />
              </View>
            ))}
          </View>
          <Text style={styles.panelLabel}>{t("library.kind")}</Text>
          <View style={styles.optionRow}>
            {KINDS.map((option) => (
              <View key={option} style={styles.optionSlot}>
                <Choice
                  label={kindLabel[option]}
                  selected={option === kind}
                  onPress={() => onKind(option)}
                  style={styles.option}
                  selectedStyle={styles.chipOn}
                  labelStyle={styles.kindLabel}
                  selectedLabelStyle={styles.chipLabelOn}
                />
              </View>
            ))}
          </View>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  chipsWrap: { flexGrow: 0 },
  chips: { paddingTop: 12, paddingHorizontal: 16, gap: 6, alignItems: "center" },
  chip: { minHeight: 40, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: "transparent", flexDirection: "row", alignItems: "center", gap: 6 },
  chipOn: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  chipLabel: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.chipText },
  chipLabelOn: { color: colors.accentHigh },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.accentSurface },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 10, color: colors.accentHigh },
  link: { paddingHorizontal: 10, minHeight: 40, justifyContent: "center" },
  linkText: { fontSize: 13, color: colors.accent },
  filterWrap: { paddingTop: 8, paddingHorizontal: 16, alignItems: "flex-start" },
  filter: { minHeight: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 6 },
  filterText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.chipText },
  panel: { marginTop: 8, marginHorizontal: 16, padding: 12, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 10 },
  panelLabel: { fontSize: 12, color: colors.textMuted },
  optionRow: { flexDirection: "row", gap: 8 },
  optionSlot: { flex: 1 },
  option: { minHeight: 36, borderRadius: 10, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: "transparent", alignItems: "center", justifyContent: "center" },
  levelLabel: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.chipText },
  kindLabel: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.chipText },
});
