import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { getMe } from "@/core/shared/api";
import { useLevel } from "@/core/shared/session";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, Screen, Text } from "@/core/shared/ui";
import { CategoryChip, useCategories } from "@/shared/categories";
import { useOpenItem } from "@/shared/chapter-download";
import { useLadderFilled } from "@/shared/ladder";
import { useLevelStatus } from "@/shared/level-status";
import { itemParts, useLocalProgress } from "@/shared/story-cover";
import { useRecommendations } from "../hooks/use-recommendations";
import { ContinueCard } from "./continue-card";
import { DailyCard } from "./daily-card";
import { ForYouCard } from "./for-you-card";
import { LadderCard } from "./ladder-card";
import { SuggestionStrip } from "./suggestion-strip";

const LADDER_LOGO = ["M4 1v24M18 1v24M4 6h14M4 13h14M4 20h14"];

function SectionHeading({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.headingRow}>
      <Text style={styles.heading}>{title}</Text>
      {onSeeAll && (
        <Pressable accessibilityRole="button" onPress={onSeeAll} style={styles.link}>
          <Text style={styles.linkText}>{t("library.seeAll")}</Text>
        </Pressable>
      )}
    </View>
  );
}

// Ana ekran (Kütüphane sekmesi): merdiven, devam et, günün bölümü, kategoriler, senin için.
export function HomeScreen() {
  const { t } = useTranslation();
  const level = useLevel();
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });
  const recommendations = useRecommendations();
  const categories = useCategories();
  const levelStatus = useLevelStatus();
  const filled = Math.max(useLadderFilled(), Math.min(5, levelStatus.status?.booksEquivalent ?? 0));
  const progress = useLocalProgress();
  const { open, errorCode } = useOpenItem();

  const items = recommendations.data ?? [];
  const continuing = items.find((entry) => entry.reason === "continue");
  const daily = items.find((entry) => entry.reason === "daily_chapter");
  const forYou = items.filter((entry) => entry.reason !== "continue" && entry.reason !== "daily_chapter");
  const finished = (item: LibraryItem) => progress.get(itemParts(item).id) ?? 0;
  const name = me.data?.profile.displayName?.trim();
  const nextLevel = levelStatus.status?.targetLevel && levelStatus.status.suggestion === "up" ? levelStatus.status.targetLevel : null;
  const ladderNext: CefrLevel | null = nextLevel ?? (({ A1: "A2", A2: "B1", B1: "B2", B2: null }) as Record<CefrLevel, CefrLevel | null>)[level];

  return (
    <Screen background={backgrounds.main}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <DynamicSvg paths={LADDER_LOGO} size={26} viewBox="0 0 22 26" color={colors.accent} />
            <Text style={styles.brandText}>Storyrung</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("home.profile")}
            onPress={() => router.navigate("/profile")}
            style={styles.profile}
          >
            <Text style={styles.initial}>{(name ?? "").charAt(0).toLocaleUpperCase() || t("home.profileInitial").charAt(0)}</Text>
          </Pressable>
        </View>
        <Text style={styles.greeting}>{name ? t("home.greeting", { name }) : t("home.greetingNoName")}</Text>

        <LadderCard level={level} filled={filled} next={ladderNext} />
        <SuggestionStrip status={levelStatus.status} storyId={continuing ? itemParts(continuing.item).id : null} />

        <SectionHeading title={t("home.continue")} />
        {continuing ? (
          <ContinueCard
            item={continuing.item}
            chapterId={continuing.chapterId}
            finishedChapters={finished(continuing.item)}
            onPress={() => open(continuing.item, continuing.chapterId)}
          />
        ) : (
          <Text style={styles.empty}>{t("home.emptyContinue")}</Text>
        )}

        {daily?.chapterId && (
          <View style={styles.dailyWrap}>
            <DailyCard item={daily.item} chapterId={daily.chapterId} onPress={() => open(daily.item, daily.chapterId)} />
          </View>
        )}

        <SectionHeading title={t("home.categories")} onSeeAll={() => router.navigate("/library")} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {categories.data?.map((category) => (
            <CategoryChip key={category.id} category={category} onPress={() => router.push(`/category/${category.id}`)} />
          ))}
        </ScrollView>

        {forYou.length > 0 && (
          <>
            <SectionHeading title={t("home.forYou")} onSeeAll={() => router.navigate("/library")} />
            <View style={styles.grid}>
              {forYou.slice(0, 2).map((entry) => (
                <ForYouCard
                  key={itemParts(entry.item).id}
                  item={entry.item}
                  finishedChapters={finished(entry.item)}
                  onPress={() => open(entry.item, entry.chapterId)}
                />
              ))}
            </View>
          </>
        )}
        {errorCode && <Text style={styles.empty}>{t(`error.${errorCode}`)}</Text>}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 24 },
  header: { paddingTop: 28, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandText: { fontFamily: fonts.display, fontSize: 22, letterSpacing: 0.2 },
  profile: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.segment,
    backgroundColor: colors.shelf,
  },
  initial: { fontFamily: fonts.uiSemiBold, fontSize: 15 },
  greeting: { marginTop: 18, marginHorizontal: 24, fontSize: 14, color: colors.textMuted },
  headingRow: { marginTop: 22, marginBottom: 10, marginHorizontal: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heading: { fontFamily: fonts.uiSemiBold, fontSize: 13, letterSpacing: 1.4, textTransform: "uppercase", color: colors.textMuted },
  link: { minHeight: 36, justifyContent: "center" },
  linkText: { fontSize: 13, color: colors.accent },
  empty: { marginHorizontal: 24, fontSize: 14, color: colors.textMuted },
  dailyWrap: { marginTop: 10 },
  chips: { paddingHorizontal: 16, gap: 8 },
  grid: { marginHorizontal: 16, flexDirection: "row", gap: 12 },
});
