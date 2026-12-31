import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { spacing } from "@/core/shared/theme";
import { Button, Screen, Text } from "@/core/shared/ui";
import { useChapter, useStory } from "@/shared/chapter-download";
import { chapterUnits, recordAnswers } from "@/shared/word-progress";
import { useEasier } from "../hooks/use-easier";
import { useFinishChapter } from "../hooks/use-finish-chapter";
import { newChapterWords } from "../utils/chapter-words";
import { QuestionBlock } from "./question-block";
import { WordGrid } from "./word-grid";

export function ChapterEndScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { t } = useTranslation();
  const { state, reload } = useChapter(chapterId);

  return (
    <Screen>
      {state.status === "loading" && <Text style={styles.centered}>{t("common.loading")}</Text>}
      {state.status === "error" && (
        <View style={styles.centered}>
          <Text>{t(`error.${state.code}`)}</Text>
          <Button label={t("common.retry")} onPress={reload} />
        </View>
      )}
      {state.status === "ready" && <ChapterEndContent chapter={state.data} />}
    </Screen>
  );
}

function ChapterEndContent({ chapter }: { chapter: Chapter }) {
  const { t } = useTranslation();
  const { state: session } = useSession();
  const { state: story } = useStory(chapter.storyId);
  const progress = useFinishChapter(chapter, story, session.targetLanguage);
  const easier = useEasier(chapter.id);
  const words = useMemo(() => newChapterWords(chapter, chapterUnits(chapter)), [chapter]);

  const detail = story.status === "ready" ? story.data : null;
  const isLast = detail ? chapter.index >= detail.story.chapterCount : false;
  const next = detail?.chapters.find((item) => item.index === chapter.index + 1);
  const hasEasier = chapter.variant === "standard" && !!detail?.chapters.find((item) => item.id === chapter.id)?.hasEasier;
  const minutes = progress ? Math.max(1, Math.round(((Date.parse(progress.finishedAt ?? progress.updatedAt) - Date.parse(progress.startedAt)) / 60000))) : 1;

  const goOn = () => {
    if (isLast && detail) router.replace(`/book-done/${detail.story.id}`);
    else if (next) router.replace(`/read/${next.id}`);
  };

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text variant="label" color="accentDim">
            {detail ? `${detail.story.title} · ${t("reader.chapter", { index: chapter.index })}` : chapter.title}
          </Text>
          <Text variant="heading">{t("chapterEnd.title")}</Text>
          {progress && (
            <Text color="textMuted">{t("chapterEnd.summary", { minutes, count: progress.newWordTapCount })}</Text>
          )}
        </View>

        {words.length > 0 && (
          <View style={styles.section}>
            <Text variant="label" color="textMuted">
              {t("chapterEnd.words")}
            </Text>
            <WordGrid words={words} />
            <Text variant="caption" color="textMuted">
              {t("chapterEnd.wordsNote")}
            </Text>
          </View>
        )}

        {chapter.questions.length > 0 && (
          <View style={styles.section}>
            <Text variant="label" color="textMuted">
              {t("chapterEnd.questions")}
            </Text>
            <QuestionBlock
              questions={chapter.questions}
              onComplete={(answers) => {
                const correct = answers.filter(
                  (answer, position) => answer.chosenIndex === chapter.questions[position].answerIndex,
                ).length;
                recordAnswers(chapter.id, answers, correct);
              }}
            />
          </View>
        )}
        {easier.errorCode && <Text color="textMuted">{t(`error.${easier.errorCode}`)}</Text>}
      </ScrollView>

      <View style={styles.footer}>
        {hasEasier && (
          <Button variant="ghost" label={t("chapterEnd.easier")} loading={easier.loading} onPress={easier.open} />
        )}
        <View style={styles.row}>
          <Button
            variant="secondary"
            label={t("chapterEnd.library")}
            style={styles.rowButton}
            onPress={() => router.replace("/")}
          />
          {(isLast || next) && (
            <Button
              label={isLast ? t("chapterEnd.finishBook") : t("chapterEnd.next", { index: chapter.index + 1 })}
              style={styles.rowButtonWide}
              disabled={!progress}
              onPress={goOn}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { textAlign: "center", alignItems: "center", gap: spacing.lg, marginTop: spacing.xxl },
  content: { padding: spacing.xl, gap: spacing.xl },
  header: { gap: spacing.xs + 2 },
  section: { gap: spacing.sm + 2 },
  footer: { padding: spacing.lg, gap: spacing.sm },
  row: { flexDirection: "row", gap: spacing.sm + 2 },
  rowButton: { flex: 1 },
  rowButtonWide: { flex: 2 },
});
