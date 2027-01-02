import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { ErrorState, LoadingState, Screen, Text } from "@/core/shared/ui";
import { nextParts } from "@/core/shared/utils";
import { useChapter, useStory } from "@/shared/chapter-download";
import { chapterUnits, recordAnswers } from "@/shared/word-progress";
import { useFinishChapter } from "../hooks/use-finish-chapter";
import { newChapterWords } from "../utils/chapter-words";
import { languageName } from "../utils/language-name";
import { QuestionBlock } from "./question-block";
import { WordGrid } from "./word-grid";

export function ChapterEndScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { t } = useTranslation();
  const { state, reload } = useChapter(chapterId);

  return (
    <Screen background={backgrounds.chapterEnd}>
      {state.status === "loading" && <LoadingState label={t("states.loading")} />}
      {state.status === "error" && <ErrorState
          title={t("states.errorTitle")}
          text={t("states.errorText")}
          retryLabel={t("states.retry")}
          onRetry={reload}
          otherLabel={t("states.downloads")}
          onOther={() => router.replace("/library")}
        />}
      {state.status === "ready" && <ChapterEndContent chapter={state.data} />}
    </Screen>
  );
}

function ChapterEndContent({ chapter }: { chapter: Chapter }) {
  const { t, language } = useTranslation();
  const { state: session } = useSession();
  const { state: story } = useStory(chapter.storyId);
  const progress = useFinishChapter(chapter, story, session.targetLanguage);
  const words = useMemo(() => newChapterWords(chapter, chapterUnits(chapter)), [chapter]);

  const detail = story.status === "ready" ? story.data : null;
  const isLast = detail ? chapter.index >= detail.story.chapterCount : false;
  const next = detail?.chapters.find((item) => item.index === chapter.index + 1);
  const waiting = next && !next.isPublished ? nextParts(next.publishedAt) : null;
  const minutes = progress ? Math.max(1, Math.round((Date.parse(progress.finishedAt ?? progress.updatedAt) - Date.parse(progress.startedAt)) / 60000)) : 1;
  const nextReturn = chapter.recurrenceHints
    .filter((hint) => chapter.newUnitIds.includes(hint.unitId) && hint.nextChapterIndex)
    .map((hint) => hint.nextChapterIndex as number)
    .sort((a, b) => a - b)[0];
  const title = detail?.story.title ?? chapter.title;

  const goOn = () => {
    if (isLast && detail) router.replace(`/book-done/${detail.story.id}`);
    else if (next) router.replace(`/read/${next.id}`);
  };

  return (
    <View style={styles.fill}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.kicker}>{`${title} · ${t("reader.chapter", { index: chapter.index })}`}</Text>
          <Text style={styles.heading}>{t("chapterEnd.title")}</Text>
          {progress && <Text style={styles.summary}>{t("chapterEnd.summary", { minutes, count: progress.newWordTapCount })}</Text>}
        </View>

        {words.length > 0 && (
          <>
            <Text style={[styles.section, styles.sectionWords]}>{t("chapterEnd.words")}</Text>
            <WordGrid words={words} />
            {nextReturn && <Text style={styles.note}>{t("chapterEnd.wordsNote", { index: nextReturn })}</Text>}
          </>
        )}

        {chapter.questions.length > 0 && (
          <>
            <Text style={[styles.section, styles.sectionQuestions]}>{t("chapterEnd.questions")}</Text>
            <QuestionBlock
              questions={chapter.questions}
              languageName={languageName(chapter.language, language)}
              onComplete={(answers) => {
                const correct = answers.filter((answer, position) => answer.chosenIndex === chapter.questions[position].answerIndex).length;
                recordAnswers(chapter.id, answers, correct);
              }}
            />
          </>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={[styles.bar, styles.library]}>
          <Text style={styles.libraryText}>{t("chapterEnd.library")}</Text>
        </Pressable>
        {waiting ? (
          <View style={[styles.bar, styles.waiting]}>
            <Text style={styles.waitingTitle}>
              {t("chapterEnd.nextWhen", { index: chapter.index + 1, when: t(`series.${waiting.day === "date" ? "onDate" : waiting.day}`, { time: waiting.time, date: waiting.date }) })}
            </Text>
            <Text style={styles.waitingHint}>{t("chapterEnd.notifyHint")}</Text>
          </View>
        ) : (
          (isLast || next) && (
            <Pressable accessibilityRole="button" disabled={!progress} onPress={goOn} style={[styles.bar, styles.onward, !progress && styles.off]}>
              <Text style={styles.onwardText}>{isLast ? t("chapterEnd.finishBook") : t("chapterEnd.next", { index: chapter.index + 1 })}</Text>
            </Pressable>
          )
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { textAlign: "center", marginTop: 48 },
  error: { alignItems: "center", gap: 16, marginTop: 48 },
  content: { paddingBottom: 16 },
  header: { paddingTop: 34, paddingHorizontal: 24, gap: 6 },
  kicker: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.accentDim },
  heading: { fontFamily: fonts.display, fontSize: 28 },
  summary: { fontSize: 14, color: colors.textMuted },
  section: { marginHorizontal: 24, fontFamily: fonts.uiSemiBold, fontSize: 13, letterSpacing: 1.3, textTransform: "uppercase", color: colors.textMuted },
  sectionWords: { marginTop: 20, marginBottom: 10 },
  sectionQuestions: { marginTop: 20, marginBottom: 10 },
  note: { marginTop: 8, marginHorizontal: 24, fontSize: 12, color: colors.textMuted },
  footer: { paddingHorizontal: 16, paddingBottom: 30, flexDirection: "row", gap: 10 },
  bar: { minHeight: 54, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  library: { flex: 1, borderWidth: 1, borderColor: colors.cardBorder },
  libraryText: { fontSize: 15 },
  onward: { flex: 2, backgroundColor: colors.accent },
  onwardText: { fontFamily: fonts.uiSemiBold, fontSize: 16, color: colors.onAccent },
  off: { opacity: 0.5 },
  waiting: { flex: 2, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.borderRaised },
  waitingTitle: { fontFamily: fonts.uiSemiBold, fontSize: 14, color: colors.accentHigh },
  waitingHint: { fontSize: 11, color: colors.textMuted },
});
