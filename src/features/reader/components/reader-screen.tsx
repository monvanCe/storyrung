import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import {
  colors,
  fonts,
  fontSizes,
  lampGradients,
  radii,
  spacing,
  type LampLevel,
} from "@/core/shared/theme";
import { Button, DynamicSvg, IconButton, Screen, Text } from "@/core/shared/ui";
import { useChapter } from "@/shared/chapter-download";
import { MeaningCard } from "@/shared/word-card";
import {
  DEFAULT_ENCOUNTER_RULES,
  recordChapterStarted,
} from "@/shared/word-progress";
import { useReadingLayout } from "../hooks/use-reading-layout";
import { useReport } from "../hooks/use-report";
import { useReaderSettings } from "../hooks/use-reader-settings";
import { useWordCard } from "../hooks/use-word-card";
import { ParagraphText } from "./paragraph-text";
import { ReportSheet } from "./report-sheet";

const BACK_ICON = ["M15 5l-7 7 7 7"];
const CARD_SPACE = 380;

export function ReaderScreen() {
  const { chapterId, first } = useLocalSearchParams<{
    chapterId: string;
    first?: string;
  }>();
  const { t, language: uiLanguage } = useTranslation();
  const { state: session } = useSession();
  const { settings } = useReaderSettings();
  const { state, reload } = useChapter(chapterId);
  const chapter = state.status === "ready" ? state.data : null;
  const { words, card, selectedKey, tap, mark, close } = useWordCard(
    chapter,
    session.targetLanguage,
  );
  const layout = useReadingLayout();
  const report = useReport(chapter?.id);
  const [progress, setProgress] = useState(0);
  const started = useRef(false);
  const [hasTapped, setHasTapped] = useState(false);

  useEffect(() => {
    if (chapter && !started.current) {
      started.current = true;
      recordChapterStarted(chapter.id);
    }
  }, [chapter]);

  const onTap = useCallback(
    (segment: TextSegment) => {
      setHasTapped(true);
      tap(segment);
    },
    [tap],
  );

  const reportedSentence = useMemo(
    () =>
      chapter?.paragraphs
        .flatMap((paragraph) => paragraph.sentences)
        .find((item) => item.id === report.sentenceId)?.text ?? "",
    [chapter, report.sentenceId],
  );
  const newUnitIds = useMemo(
    () => new Set(chapter?.newUnitIds ?? []),
    [chapter],
  );

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } =
        event.nativeEvent;
      const scrollable = contentSize.height - layoutMeasurement.height;
      setProgress(
        scrollable > 0
          ? Math.min(1, Math.max(0, contentOffset.y / scrollable))
          : 1,
      );
    },
    [],
  );

  const goBack = () =>
    router.canGoBack() ? router.back() : router.replace("/");

  return (
    <Screen gradient={lampGradients[settings.lampWarmth as LampLevel]}>
      <View style={styles.header}>
        <IconButton accessibilityLabel={t("reader.back")} onPress={goBack}>
          <DynamicSvg paths={BACK_ICON} />
        </IconButton>
        <View style={styles.titleBlock}>
          {chapter && (
            <>
              <Text
                variant="caption"
                color="textMuted"
                style={styles.chapterLabel}
              >
                {t("reader.chapter", { index: chapter.index })}
              </Text>
              <Text style={styles.title}>{chapter.title}</Text>
            </>
          )}
        </View>
        <IconButton
          accessibilityLabel={t("reader.settingsLabel")}
          onPress={() => router.push(`/read/${chapterId}/settings`)}
        >
          <Text style={styles.settingsGlyph}>Aa</Text>
        </IconButton>
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.round(progress * 100)}%` },
          ]}
        />
      </View>

      {first === "1" && chapter && !hasTapped && (
        <View style={styles.firstHint}>
          <Text color="accentHigh">{t("reader.firstHint")}</Text>
        </View>
      )}

      {state.status === "loading" && (
        <Text style={styles.centered}>{t("common.loading")}</Text>
      )}
      {state.status === "error" && (
        <View style={styles.errorBlock}>
          <Text>{t(`error.${state.code}`)}</Text>
          <Button label={t("common.retry")} onPress={reload} />
        </View>
      )}
      {chapter && (
        <FlatList
          data={chapter.paragraphs}
          keyExtractor={(_, index) => String(index)}
          onScroll={onScroll}
          scrollEventThrottle={64}
          initialNumToRender={8}
          windowSize={7}
          contentContainerStyle={styles.content}
          renderItem={({ item }) => (
            <View style={styles.paragraph}>
              <ParagraphText
                paragraph={item}
                newUnitIds={newUnitIds}
                words={words}
                settings={settings}
                layout={layout}
                selectedKey={selectedKey}
                reportingSentenceId={report.sentenceId}
                onTap={onTap}
                onReport={report.open}
              />
            </View>
          )}
        />
      )}

      {chapter && <ReportSheet sentence={reportedSentence} report={report} />}
      {chapter && card && (
        <MeaningCard
          model={card}
          knownAfter={DEFAULT_ENCOUNTER_RULES.knownAfter}
          onKnown={() => mark("known")}
          onLearning={() => mark("learning")}
        />
      )}
      {chapter && !card && (
        <View style={styles.footer}>
          <Text variant="caption" color="textMuted" style={styles.hint}>
            {t("reader.hint")}
          </Text>
          <Button
            variant="secondary"
            label={t("reader.finish")}
            onPress={() => router.push(`/chapter-end/${chapter.id}`)}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  firstHint: {
    alignSelf: "flex-start",
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.lg - 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.accentDim,
    backgroundColor: colors.surfaceMuted,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  titleBlock: { alignItems: "center", gap: spacing.xs / 2 },
  chapterLabel: { textTransform: "uppercase", letterSpacing: 1 },
  title: { fontFamily: fonts.display, fontSize: fontSizes.bodyLarge },
  settingsGlyph: { fontFamily: fonts.reading, fontSize: fontSizes.bodyLarge },
  progressTrack: {
    marginHorizontal: spacing.xl,
    marginTop: spacing.sm + 2,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.segment,
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
    backgroundColor: colors.accent,
  },
  content: { padding: spacing.xl, paddingBottom: CARD_SPACE },
  paragraph: { marginBottom: spacing.lg },
  centered: { textAlign: "center", marginTop: spacing.xxl },
  errorBlock: { alignItems: "center", gap: spacing.lg, padding: spacing.xl },
  footer: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.xl,
    gap: spacing.md,
  },
  hint: { textAlign: "center" },
});
