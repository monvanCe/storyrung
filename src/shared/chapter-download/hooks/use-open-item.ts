import { router } from "expo-router";
import { useCallback, useState } from "react";
import { ApiException } from "@/core/shared/api";
import { getBookProgress } from "@/core/shared/db";
import { loadStory } from "../services/chapter-repository";

// Kütüphane kartına dokununca: seri ise seri sayfası, hikaye ise bölüm listesini alıp sıradaki bölümü açar.
export function useOpenItem() {
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);

  const open = useCallback(
    async (item: LibraryItem, chapterId?: string | null) => {
      setErrorCode(null);
      if (item.kind === "series" && item.series) {
        router.push(`/series/${item.series.id}`);
        return;
      }
      if (!item.story) return;
      if (chapterId) {
        router.push(`/read/${chapterId}`);
        return;
      }
      try {
        const detail = await loadStory(item.story.id);
        const finished = Math.max(
          (await getBookProgress(item.story.id))?.chaptersFinished ?? 0,
          item.progress?.chaptersFinished ?? 0,
        );
        const published = detail.chapters.filter(
          (chapter) => chapter.isPublished,
        );
        const next = published[Math.min(finished, published.length - 1)];
        if (next) router.push(`/read/${next.id}`);
      } catch (error) {
        setErrorCode(error instanceof ApiException ? error.code : "INTERNAL");
      }
    },
    [],
  );

  return { open, errorCode };
}
