import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { ApiException } from "@/core/shared/api";
import { useLevel } from "@/core/shared/session";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, DynamicSvg, IconButton, Screen, Text } from "@/core/shared/ui";
import { localizedText, useCategories } from "@/shared/categories";
import { useOpenItem } from "@/shared/chapter-download";
import { itemParts } from "@/shared/story-cover";
import { BACK_ICON } from "../consts/library";
import { getCategory } from "../services/library-api";
import { CategoryCard } from "./category-card";
import { CategoryRow } from "./category-row";
import { ComingSoon } from "./coming-soon";
import { FeaturedCover } from "./featured-cover";

// Kategori detayı: üstte kategori çipleri (aynı ekranda değişir), kart, öne çıkanlar ve "Hepsi" listesi; "Yakında" ise boş durum.
export function CategoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, language } = useTranslation();
  const level = useLevel();
  const [selected, setSelected] = useState(id);
  const categories = useCategories();
  const detail = useQuery({ queryKey: ["category", selected], queryFn: () => getCategory(selected) });
  const { open } = useOpenItem();
  const errorCode = detail.error instanceof ApiException ? detail.error.code : detail.error ? "INTERNAL" : null;
  const category = detail.data?.category;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.bar}>
          <IconButton accessibilityLabel={t("library.back")} onPress={() => (router.canGoBack() ? router.back() : router.navigate("/library"))}>
            <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
          </IconButton>
          <Text style={styles.title}>{t("category.title")}</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsWrap} contentContainerStyle={styles.chips}>
          {categories.data?.map((entry) => (
            <Choice
              key={entry.id}
              label={localizedText(entry.title, language)}
              selected={entry.id === selected}
              onPress={() => setSelected(entry.id)}
              style={styles.chip}
              selectedStyle={styles.chipOn}
              labelStyle={styles.chipLabel}
              selectedLabelStyle={styles.chipLabelOn}
            >
              {entry.isComingSoon && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{t("card.comingSoon")}</Text>
                </View>
              )}
            </Choice>
          ))}
        </ScrollView>

        {errorCode && <Text style={styles.error}>{t(`error.${errorCode}`)}</Text>}
        {category && <CategoryCard category={category} level={level} />}
        {category?.isComingSoon && <ComingSoon category={category} />}

        {category && !category.isComingSoon && !!detail.data?.featured.length && (
          <>
            <Text style={[styles.heading, styles.featuredHeading]}>{t("category.featured")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featured}>
              {detail.data.featured.slice(0, 3).map((item) => (
                <FeaturedCover key={itemParts(item).id} item={item} onPress={() => open(item)} />
              ))}
            </ScrollView>
          </>
        )}

        {category && !category.isComingSoon && !!detail.data?.items.items.length && (
          <>
            <Text style={[styles.heading, styles.allHeading]}>{t("category.all")}</Text>
            <View style={styles.list}>
              {detail.data.items.items.map((item, index) => (
                <CategoryRow key={itemParts(item).id} item={item} index={index} onPress={() => open(item)} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  bar: { paddingTop: 22, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 4 },
  title: { fontFamily: fonts.display, fontSize: 22 },
  chipsWrap: { flexGrow: 0 },
  chips: { paddingTop: 10, paddingHorizontal: 16, gap: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 6 },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipLabel: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.chipText },
  chipLabelOn: { color: colors.onAccent },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, backgroundColor: colors.accentSurface },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 10, color: colors.accentHigh },
  heading: { fontFamily: fonts.uiSemiBold, fontSize: 12, letterSpacing: 1.3, textTransform: "uppercase", color: colors.textMuted, marginHorizontal: 24 },
  featuredHeading: { marginTop: 16, marginBottom: 8 },
  allHeading: { marginTop: 18 },
  featured: { paddingHorizontal: 16, gap: 10 },
  list: { marginTop: 10, marginHorizontal: 16, gap: 10 },
  error: { marginTop: 16, marginHorizontal: 24, color: colors.textMuted },
});
