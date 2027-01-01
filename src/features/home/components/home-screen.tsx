import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useLevel } from "@/core/shared/session";
import {
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/core/shared/theme";
import { DynamicSvg, Screen, Text } from "@/core/shared/ui";
import { CategoryChip, useCategories } from "@/shared/categories";
import { useOpenItem } from "@/shared/chapter-download";
import { useLadderFilled } from "@/shared/ladder";
import { LevelSuggestionStrip, useLevelStatus } from "@/shared/level-status";
import { itemParts, StoryCard, useLocalProgress } from "@/shared/story-cover";
import { useRecommendations } from "../hooks/use-recommendations";
import { ContinueCard } from "./continue-card";
import { LadderCard } from "./ladder-card";

const PROFILE_ICON = [
  "M12 12a4 4 0 100-8 4 4 0 000 8z",
  "M4 21c0-4 3.5-6 8-6s8 2 8 6",
];

export function HomeScreen() {
  const { t } = useTranslation();
  const level = useLevel();
  const recommendations = useRecommendations();
  const categories = useCategories();
  const levelStatus = useLevelStatus();
  const filled = Math.max(
    useLadderFilled(),
    Math.min(5, levelStatus.data?.booksEquivalent ?? 0),
  );
  const progress = useLocalProgress();
  const { open, errorCode } = useOpenItem();

  const items = recommendations.data ?? [];
  const continuing = items.find((entry) => entry.reason === "continue");
  const daily = items.find((entry) => entry.reason === "daily_chapter");
  const forYou = items.filter(
    (entry) => entry.reason !== "continue" && entry.reason !== "daily_chapter",
  );
  const finished = (item: LibraryItem) => progress.get(itemParts(item).id) ?? 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.brand}>Storyrung</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.profile")}
            onPress={() => router.navigate("/profile")}
            style={styles.profile}
          >
            <DynamicSvg paths={PROFILE_ICON} size={20} />
          </Pressable>
        </View>
        <Text color="textMuted">{t("home.greeting")}</Text>

        <LadderCard level={level} filled={filled} />
        <LevelSuggestionStrip status={levelStatus.data} />

        <Text variant="label" color="textMuted" style={styles.section}>
          {t("home.continue")}
        </Text>
        {continuing ? (
          <ContinueCard
            item={continuing.item}
            finishedChapters={finished(continuing.item)}
            onPress={() => open(continuing.item, continuing.chapterId)}
          />
        ) : (
          <Text color="textMuted">{t("home.emptyContinue")}</Text>
        )}

        {daily && (
          <>
            <Text variant="label" color="textMuted" style={styles.section}>
              {t("home.daily")}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => open(daily.item, daily.chapterId)}
              style={styles.daily}
            >
              <View style={styles.dot} />
              <View style={styles.dailyText}>
                <Text variant="title">{itemParts(daily.item).title}</Text>
                <Text variant="caption" color="textMuted">
                  {t("home.dailySub")}
                </Text>
              </View>
            </Pressable>
          </>
        )}

        <View style={styles.sectionRow}>
          <Text variant="label" color="textMuted">
            {t("home.categories")}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate("/library")}
            style={styles.link}
          >
            <Text variant="caption" color="accent">
              {t("library.seeAll")}
            </Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {categories.data?.map((category) => (
            <CategoryChip
              key={category.id}
              category={category}
              onPress={() => router.push(`/category/${category.id}`)}
            />
          ))}
        </ScrollView>

        {forYou.length > 0 && (
          <>
            <Text variant="label" color="textMuted" style={styles.section}>
              {t("home.forYou")}
            </Text>
            <View style={styles.grid}>
              {forYou.slice(0, 2).map((entry) => (
                <StoryCard
                  key={itemParts(entry.item).id}
                  item={entry.item}
                  finishedChapters={finished(entry.item)}
                  onPress={() => open(entry.item, entry.chapterId)}
                />
              ))}
            </View>
          </>
        )}
        {errorCode && <Text color="textMuted">{t(`error.${errorCode}`)}</Text>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.md + 2 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontFamily: fonts.display, fontSize: fontSizes.heading },
  profile: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.segment,
    backgroundColor: colors.surfaceRaised,
  },
  section: { marginTop: spacing.md },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  link: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.sm,
  },
  chips: { gap: spacing.sm },
  daily: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md + 2,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  dailyText: { flex: 1, gap: 2 },
  grid: { flexDirection: "row", gap: spacing.md },
});
