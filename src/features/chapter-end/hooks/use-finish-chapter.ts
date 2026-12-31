import { useEffect, useRef, useState } from "react";
import { recordBookChapterFinished } from "@/shared/ladder";
import { finishChapter } from "@/shared/word-progress";

// Bölüm sonu açılınca bölümü bir kez bitirir; ilk bitişte kitap ilerlemesini de günceller.
export function useFinishChapter(
  chapter: Chapter,
  story: LoadState<StoryDetail>,
  language: LanguageCode,
): LocalChapterProgress | null {
  const [progress, setProgress] = useState<LocalChapterProgress | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || story.status === "loading") return;
    started.current = true;
    finishChapter(chapter, language).then(async (result) => {
      if (result.firstTime && story.status === "ready") await recordBookChapterFinished(story.data.story);
      setProgress(result.progress);
    });
  }, [chapter, story, language]);

  return progress;
}
