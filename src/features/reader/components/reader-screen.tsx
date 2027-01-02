import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { lampBackground } from "@/core/shared/theme";
import { ErrorState, LoadingState, Screen, useToast } from "@/core/shared/ui";
import { useChapter } from "@/shared/chapter-download";
import { MeaningCard } from "@/shared/word-card";
import { recordChapterStarted } from "@/shared/word-progress";
import { useChapterVariant } from "../hooks/use-chapter-variant";
import { useReadingLayout } from "../hooks/use-reading-layout";
import { useReaderSettings } from "../hooks/use-reader-settings";
import { useReadingPosition } from "../hooks/use-reading-position";
import { useReport } from "../hooks/use-report";
import { useWordCard } from "../hooks/use-word-card";
import { ActionPills } from "./action-pills";
import { ClosedFooter } from "./closed-footer";
import { ReaderFade } from "./reader-fade";
import { useScrollToSentence } from "../hooks/use-scroll-to-sentence";
import { ReaderHeader } from "./reader-header";
import { ReadingText } from "./reading-text";
import { ReportSheet } from "./report-sheet";

// Okuyucu: üst çubuk, ilerleme, hap düğmeler, dokunulabilir metin; altta anlam kartı, Bildir sayfası ya da "Bölümü bitir".
export function ReaderScreen() {
  const { chapterId, sentenceId } = useLocalSearchParams<{ chapterId: string; sentenceId?: string }>();
  const { t } = useTranslation();
  const toast = useToast();
  const { state: session } = useSession();
  const { settings } = useReaderSettings();
  const { state, reload } = useChapter(chapterId);
  const standard = state.status === "ready" ? state.data : null;
  const variant = useChapterVariant(standard);
  const chapter = variant.easier ?? standard;
  const { words, card, selectedKey, tap, mark, close } = useWordCard(chapter, session.targetLanguage);
  const layout = useReadingLayout();
  const report = useReport(chapter?.id);
  const position = useReadingPosition(standard);
  const started = useRef(false);
  const { listRef, onScrollToIndexFailed } = useScrollToSentence(standard, sentenceId);

  useEffect(() => {
    if (standard && !started.current) {
      started.current = true;
      recordChapterStarted(standard.id);
    }
  }, [standard]);
  useEffect(() => {
    if (variant.errorCode) toast(t(`error.${variant.errorCode}`));
  }, [variant.errorCode, toast, t]);

  const reportedSentence = useMemo(
    () =>
      chapter?.paragraphs.flatMap((paragraph) => paragraph.sentences).find((item) => item.id === report.sentenceId)?.text ?? "",
    [chapter, report.sentenceId],
  );
  const newUnitIds = useMemo(() => new Set(chapter?.newUnitIds ?? []), [chapter]);
  const lamp = lampBackground(settings.lamp);
  const reportOpen = report.sentenceId !== null;
  const openReport = (sentenceId: string) => {
    close();
    report.open(sentenceId);
  };

  return (
    <Screen background={lamp.background} backgroundColor={lamp.backgroundColor}>
      <ReaderHeader chapterId={chapterId} index={standard?.index ?? null} title={standard?.title ?? ""} fraction={position.fraction} />
      <ActionPills easier={!!variant.easier} pinned={variant.pinned} onEasier={variant.toggleEasier} onPinned={variant.togglePinned} />

      {state.status === "loading" && <LoadingState label={t("states.loading")} />}
      {state.status === "error" && <ErrorState
          title={t("states.errorTitle")}
          text={t("states.errorText")}
          retryLabel={t("states.retry")}
          onRetry={reload}
          otherLabel={t("states.downloads")}
          onOther={() => router.replace("/library")}
        />}
      {chapter && (
        <FlatList
          ref={listRef}
          onScrollToIndexFailed={onScrollToIndexFailed}
          data={chapter.paragraphs}
          keyExtractor={(_, index) => String(index)}
          onScroll={position.onScroll}
          scrollEventThrottle={64}
          initialNumToRender={8}
          windowSize={7}
          contentContainerStyle={styles.content}
          renderItem={({ item, index }) => (
            <ReadingText
              paragraph={item}
              isLast={index === chapter.paragraphs.length - 1}
              newUnitIds={newUnitIds}
              words={words}
              settings={settings}
              layout={layout}
              selectedKey={selectedKey}
              reportingSentenceId={report.sentenceId}
              onTap={tap}
              onReport={openReport}
            />
          )}
        />
      )}

      {chapter && <ReaderFade tall={reportOpen} />}
      {chapter && <ReportSheet sentence={reportedSentence} report={report} />}
      {chapter && card && !reportOpen && <MeaningCard model={card} onKnown={() => mark("known")} onLearning={() => mark("learning")} />}
      {chapter && !card && !reportOpen && <ClosedFooter chapterId={standard?.id ?? chapter.id} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 26, paddingHorizontal: 24, paddingBottom: 380 },
  centered: { textAlign: "center", marginTop: 48 },
  error: { alignItems: "center", gap: 16, padding: 24 },
});
