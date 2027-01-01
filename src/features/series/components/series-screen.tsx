import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { ApiException } from "@/core/shared/api";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Button, DynamicSvg, IconButton, Screen, Text } from "@/core/shared/ui";
import { StoryCover, useLocalProgress } from "@/shared/story-cover";
import { useSeries } from "../hooks/use-series";
import { ChapterRow } from "./chapter-row";

const BACK_ICON = ["M15 5l-7 7 7 7"];

export function SeriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const { data, error, refetch, follow } = useSeries(id);
  const finished = useLocalProgress().get(id) ?? 0;
  const errorCode =
    error instanceof ApiException ? error.code : error ? "INTERNAL" : null;
  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  const published =
    data?.chapters.filter((chapter) => chapter.isPublished) ?? [];
  const next = published[Math.min(finished, published.length - 1)];
  const allRead = published.length > 0 && finished >= published.length;

  return (
    <Screen>
      <View style={styles.top}>
        <IconButton accessibilityLabel={t("reader.back")} onPress={goBack}>
          <DynamicSvg paths={BACK_ICON} />
        </IconButton>
        {data && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: data.following }}
            onPress={() => follow.mutate(!data.following)}
            style={[styles.follow, data.following && styles.followOn]}
          >
            <Text
              style={[
                styles.followText,
                { color: data.following ? colors.accentHigh : colors.onAccent },
              ]}
            >
              {data.following ? t("series.following") : t("series.follow")}
            </Text>
          </Pressable>
        )}
      </View>

      {errorCode && (
        <View style={styles.error}>
          <Text>{t(`error.${errorCode}`)}</Text>
          <Button label={t("common.retry")} onPress={() => refetch()} />
        </View>
      )}

      {data && (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.cover}>
              <StoryCover
                title={data.series.title}
                level={data.series.level}
                seed={data.series.coverSeed}
                height={186}
              />
            </View>
            <Text variant="heading">{data.series.title}</Text>
            <View style={styles.chips}>
              <Chip text={t(`genre.${data.series.genre}`)} />
              <Chip text={data.series.level} accent />
              <Chip
                text={t("card.chapters", { count: data.series.chapterCount })}
              />
            </View>
            <Text color="textMuted">{data.premise}</Text>
            <Text variant="label" color="textMuted" style={styles.sectionTitle}>
              {t("series.chapters")}
            </Text>
            <View style={styles.list}>
              {data.chapters.map((chapter) => {
                const state =
                  chapter.index <= finished
                    ? "read"
                    : chapter.id === next?.id
                      ? "next"
                      : chapter.isPublished
                        ? "later"
                        : "waiting";
                return (
                  <ChapterRow
                    key={chapter.id}
                    chapter={chapter}
                    state={state}
                    onPress={() => router.push(`/read/${chapter.id}`)}
                  />
                );
              })}
            </View>
          </ScrollView>
          <View style={styles.footer}>
            <Button
              label={
                allRead
                  ? t("series.allRead")
                  : finished === 0
                    ? t("series.start")
                    : t("series.continue", {
                        index: next?.index ?? finished + 1,
                      })
              }
              disabled={!next || allRead}
              onPress={() => next && router.push(`/read/${next.id}`)}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

function Chip({ text, accent = false }: { text: string; accent?: boolean }) {
  return (
    <View style={[styles.chip, accent && styles.chipAccent]}>
      <Text variant="caption" color={accent ? "accentHigh" : "text"}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.lg,
  },
  follow: {
    minHeight: 40,
    paddingHorizontal: spacing.md + 2,
    justifyContent: "center",
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accent,
  },
  followOn: { backgroundColor: colors.accentSurface },
  followText: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.label },
  error: { alignItems: "center", gap: spacing.lg, padding: spacing.xl },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  cover: { alignSelf: "center", width: 132, marginBottom: spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm - 2 },
  chip: {
    paddingHorizontal: spacing.sm + 1,
    paddingVertical: spacing.xs,
    borderRadius: radii.md,
    backgroundColor: colors.chip,
  },
  chipAccent: { backgroundColor: colors.accentSurface },
  sectionTitle: { marginTop: spacing.md },
  list: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  footer: { padding: spacing.lg },
});
