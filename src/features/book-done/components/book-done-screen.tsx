import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Button, ErrorState, LoadingState, Screen, Text } from "@/core/shared/ui";
import { useStory } from "@/shared/chapter-download";
import { BOOKS_PER_RUNG } from "@/shared/ladder";
import { useUserWords } from "@/shared/word-progress";
import { useBookStats } from "../hooks/use-book-stats";
import { ClosingBook } from "./closing-book";
import { MiniLadder } from "./mini-ladder";

export function BookDoneScreen() {
  const { storyId } = useLocalSearchParams<{ storyId: string }>();
  const { t } = useTranslation();
  const { state, reload } = useStory(storyId);

  return (
    <Screen background={backgrounds.bookDone}>
      {state.status === "loading" && <LoadingState label={t("states.loading")} />}
      {state.status === "error" && (
        <ErrorState
          title={t("states.errorTitle")}
          text={t("states.errorText")}
          retryLabel={t("states.retry")}
          onRetry={reload}
          otherLabel={t("states.downloads")}
          onOther={() => router.replace("/library")}
        />
      )}
      {state.status === "ready" && <BookDoneContent detail={state.data} />}
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

function BookDoneContent({ detail }: { detail: StoryDetail }) {
  const { t } = useTranslation();
  const { state: session } = useSession();
  const { words } = useUserWords(session.targetLanguage);
  const stats = useBookStats(detail, words);
  const { story } = detail;
  const filled = stats?.filled ?? 0;

  return (
    <View style={styles.fill}>
      <MiniLadder
        level={story.level}
        filled={filled}
        label={t("bookDone.ladderLabel", { level: story.level, filled, total: BOOKS_PER_RUNG })}
      />
      <ClosingBook />
      <View style={styles.texts}>
        <Text style={styles.kicker}>{t("bookDone.eyebrow")}</Text>
        <Text style={styles.title}>{story.title}</Text>
        <Text style={styles.sub}>{t("bookDone.rung", { level: story.level })}</Text>
      </View>
      <View style={styles.stats}>
        <Stat value={String(stats?.chapters ?? detail.chapters.length)} label={t("bookDone.chapters")} />
        <Stat value={String(stats?.newWords ?? 0)} label={t("bookDone.newWords")} />
        <Stat value={`%${stats?.knownPercent ?? 0}`} label={t("bookDone.known")} />
      </View>
      <View style={styles.footer}>
        <Button label={t("bookDone.ladder")} onPress={() => router.push("/ladder")} />
        <Pressable accessibilityRole="link" onPress={() => router.push("/new-story")} style={styles.link}>
          <Text style={styles.linkText}>{t("bookDone.more")}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: "hidden" },
  texts: { paddingTop: 24, paddingHorizontal: 28, alignItems: "center", gap: 8 },
  kicker: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.accentDim },
  title: { fontFamily: fonts.reading, fontSize: 26, lineHeight: 32.5, textAlign: "center" },
  sub: { fontSize: 15, lineHeight: 22.5, textAlign: "center", color: colors.chipText },
  stats: { flexDirection: "row", gap: 8, marginTop: 22, marginHorizontal: 16 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 12, paddingHorizontal: 6, borderRadius: 16, backgroundColor: colors.surface },
  value: { fontFamily: fonts.uiSemiBold, fontSize: 20 },
  label: { fontSize: 12, color: colors.textMuted },
  footer: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30, gap: 8 },
  link: { minHeight: 46, alignItems: "center", justifyContent: "center" },
  linkText: { fontSize: 15, color: colors.accent },
});
