import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { colors, radii, spacing } from "@/core/shared/theme";
import { Button, Screen, Text } from "@/core/shared/ui";
import { useStory } from "@/shared/chapter-download";
import { BOOKS_PER_RUNG, Ladder } from "@/shared/ladder";
import { useUserWords } from "@/shared/word-progress";
import { useBookStats } from "../hooks/use-book-stats";

export function BookDoneScreen() {
  const { storyId } = useLocalSearchParams<{ storyId: string }>();
  const { t } = useTranslation();
  const { state, reload } = useStory(storyId);

  return (
    <Screen>
      {state.status === "loading" && <Text style={styles.centered}>{t("common.loading")}</Text>}
      {state.status === "error" && (
        <View style={styles.centeredBlock}>
          <Text>{t(`error.${state.code}`)}</Text>
          <Button label={t("common.retry")} onPress={reload} />
        </View>
      )}
      {state.status === "ready" && <BookDoneContent detail={state.data} />}
    </Screen>
  );
}

function BookDoneContent({ detail }: { detail: StoryDetail }) {
  const { t } = useTranslation();
  const { state: session } = useSession();
  const { words } = useUserWords(session.targetLanguage);
  const stats = useBookStats(detail, words);
  const { story } = detail;
  const stat = (value: string, label: string) => (
    <View style={styles.stat}>
      <Text variant="title">
        {value}
      </Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.ladder}>
          <Ladder
            level={story.level}
            filled={stats?.filled ?? 0}
            accessibilityLabel={t("bookDone.ladderLabel", {
              level: story.level,
              filled: stats?.filled ?? 0,
              total: BOOKS_PER_RUNG,
            })}
          />
        </View>
        <View style={styles.header}>
          <Text variant="label" color="accentDim">
            {t("bookDone.eyebrow")}
          </Text>
          <Text variant="heading" style={styles.center}>
            {story.title}
          </Text>
          <Text color="textMuted" style={styles.center}>
            {t("bookDone.rung", { level: story.level })}
          </Text>
        </View>
        {stats && (
          <View style={styles.stats}>
            {stat(String(stats.chapters), t("bookDone.chapters"))}
            {stat(String(stats.newWords), t("bookDone.newWords"))}
            {stat(`%${stats.knownPercent}`, t("bookDone.known"))}
          </View>
        )}
      </ScrollView>
      <View style={styles.footer}>
        <Button label={t("bookDone.ladder")} onPress={() => router.push("/level/up")} />
        <Button variant="ghost" label={t("bookDone.more")} onPress={() => router.push("/new-story")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { textAlign: "center", marginTop: spacing.xxl },
  centeredBlock: { alignItems: "center", gap: spacing.lg, marginTop: spacing.xxl },
  content: { padding: spacing.xl, gap: spacing.xl },
  ladder: { alignSelf: "flex-end", width: 150, marginRight: spacing.sm, marginTop: spacing.sm },
  header: { alignItems: "center", gap: spacing.sm, marginTop: spacing.xxl },
  center: { textAlign: "center" },
  stats: { flexDirection: "row", gap: spacing.sm },
  stat: {
    flex: 1,
    alignItems: "center",
    padding: spacing.md,
    borderRadius: radii.lg - 2,
    backgroundColor: colors.surface,
  },
  footer: { padding: spacing.lg, gap: spacing.sm },
});
