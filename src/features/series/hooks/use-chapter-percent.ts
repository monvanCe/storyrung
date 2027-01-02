import { useEffect, useState } from "react";
import { getChapterProgress } from "@/core/shared/db";
import { loadChapter } from "@/shared/chapter-download";

// Yarım kalan bölümün okunma yüzdesi: son okunan cümlenin bölümdeki sırasından hesaplanır; kayıt yoksa null.
export function useChapterPercent(chapterId: string | null): number | null {
  const [percent, setPercent] = useState<number | null>(null);
  useEffect(() => {
    if (!chapterId) return;
    let cancelled = false;
    (async () => {
      const progress = await getChapterProgress(chapterId);
      if (!progress?.lastSentenceId || progress.finishedAt) return;
      const chapter = await loadChapter(chapterId);
      const ids = chapter.paragraphs.flatMap((paragraph) => paragraph.sentences.map((sentence) => sentence.id));
      const at = ids.indexOf(progress.lastSentenceId);
      if (!cancelled && at >= 0) setPercent(Math.round(((at + 1) / ids.length) * 100));
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [chapterId]);
  return percent;
}
