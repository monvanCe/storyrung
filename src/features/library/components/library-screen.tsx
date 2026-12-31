import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Screen, Text } from "@/core/shared/ui";
import { localizedText, useCategories } from "@/shared/categories";
import { useCatalog, useMyLibrary } from "../hooks/use-library-pages";
import { ItemGrid } from "./item-grid";
import { SegmentedTabs } from "./segmented-tabs";

type Mode = "mine" | "catalog";

export function LibraryScreen() {
  const { t, language } = useTranslation();
  const [mode, setMode] = useState<Mode>("mine");
  const [filter, setFilter] = useState<MyLibraryFilter>("in_progress");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const categories = useCategories();
  const mine = useMyLibrary(filter);
  const catalog = useCatalog(categoryId);
  const active = mode === "mine" ? mine : catalog;

  const header = (
    <View style={styles.header}>
      <Text variant="heading">{t("library.title")}</Text>
      <SegmentedTabs
        variant="segmented"
        selected={mode}
        onSelect={setMode}
        options={[
          { value: "mine", label: t("library.mine") },
          { value: "catalog", label: t("library.catalog") },
        ]}
      />
      {mode === "mine" ? (
        <SegmentedTabs
          variant="pills"
          selected={filter}
          onSelect={setFilter}
          options={[
            { value: "in_progress", label: t("library.reading") },
            { value: "finished", label: t("library.finished") },
            { value: "all", label: t("library.all") },
          ]}
        />
      ) : (
        <View style={styles.categoryBlock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            <CategoryPill
              label={t("library.all")}
              selected={categoryId === null}
              onPress={() => setCategoryId(null)}
            />
            {categories.data?.map((category) => (
              <CategoryPill
                key={category.id}
                label={localizedText(category.title, language)}
                selected={categoryId === category.id}
                onPress={() => setCategoryId(category.id)}
              />
            ))}
          </ScrollView>
          {categoryId && (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/category/${categoryId}`)}
              style={styles.link}
            >
              <Text color="accent">{t("library.seeAll")}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );

  return (
    <Screen>
      <ItemGrid
        items={active.items}
        header={header}
        hasMore={!!active.hasNextPage}
        loadingMore={active.isFetchingNextPage}
        onLoadMore={() => active.fetchNextPage()}
      />
    </Screen>
  );
}

function CategoryPill({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.pill, selected && styles.pillOn]}
    >
      <Text style={[styles.pillText, selected && { color: colors.accentHigh }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md + 2, marginBottom: spacing.sm },
  categoryBlock: { gap: spacing.sm },
  chips: { gap: spacing.sm - 2 },
  link: { alignSelf: "flex-end", minHeight: 36, justifyContent: "center" },
  pill: {
    minHeight: 40,
    paddingHorizontal: spacing.md,
    justifyContent: "center",
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  pillOn: { borderColor: colors.accent, backgroundColor: colors.accentSurface },
  pillText: {
    fontFamily: fonts.uiMedium,
    fontSize: fontSizes.caption,
    color: colors.textMuted,
  },
});
