import { useCallback, useRef, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { getChapterProgress, saveChapterProgress } from "@/core/shared/db";

const SAVE_EVERY_MS = 1500;

// Kaydırma oranı: üstteki ilerleme çubuğunu sürer; en son okunan cümle yerelde saklanır (Seri ekranındaki %N buradan gelir).
export function useReadingPosition(chapter: Chapter | null) {
  const [fraction, setFraction] = useState(0);
  const lastSaved = useRef(0);
  const sentenceIds = chapter?.paragraphs.flatMap((paragraph) => paragraph.sentences.map((sentence) => sentence.id)) ?? [];

  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      const scrollable = contentSize.height - layoutMeasurement.height;
      const next = scrollable > 0 ? Math.min(1, Math.max(0, contentOffset.y / scrollable)) : 1;
      setFraction(next);
      const now = Date.now();
      if (!chapter || sentenceIds.length === 0 || now - lastSaved.current < SAVE_EVERY_MS) return;
      lastSaved.current = now;
      const sentenceId = sentenceIds[Math.min(sentenceIds.length - 1, Math.round(next * (sentenceIds.length - 1)))];
      getChapterProgress(chapter.id).then((row) => {
        if (row && !row.finishedAt) saveChapterProgress({ ...row, lastSentenceId: sentenceId, updatedAt: new Date().toISOString() });
      });
    },
    // sentenceIds her çizimde yeniden kurulur; bölüm değişince bağımlılık chapter ile izlenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapter],
  );
  return { fraction, onScroll };
}
