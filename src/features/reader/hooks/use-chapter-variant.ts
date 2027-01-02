import { useCallback, useEffect, useState } from "react";
import { ApiException } from "@/core/shared/api";
import { getStoryEasier, setChapterPinned, setStoryEasier } from "@/core/shared/db";
import { getEasier, isChapterPinned } from "@/shared/chapter-download";

// "Kolaylaştır" (hikaye başına, cihazda saklanır) ve "Çevrimdışı sakla" düğmelerinin durumu.
// Kolay sürüm açıkken metin ve anlamlar kolay bölümden gelir; ilerleme standart bölüme yazılır.
export function useChapterVariant(chapter: Chapter | null) {
  const [easier, setEasier] = useState<Chapter | null>(null);
  const [pinned, setPinned] = useState(false);
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);
  const chapterId = chapter?.id;
  const storyId = chapter?.storyId;

  useEffect(() => {
    if (!chapterId || !storyId) return;
    let cancelled = false;
    isChapterPinned(chapterId).then((value) => !cancelled && setPinned(value));
    if (getStoryEasier(storyId)) {
      // Sonraki bölümler tercihle kolay sürümde açılır; kolay sürüm yoksa standart gösterilir.
      getEasier(chapterId).then(
        (value) => !cancelled && setEasier(value),
        () => undefined,
      );
    }
    return () => {
      cancelled = true;
    };
  }, [chapterId, storyId]);

  const toggleEasier = useCallback(async () => {
    if (!chapterId || !storyId) return;
    setErrorCode(null);
    if (easier) {
      setEasier(null);
      setStoryEasier(storyId, false);
      return;
    }
    try {
      setEasier(await getEasier(chapterId));
      setStoryEasier(storyId, true);
    } catch (error) {
      setErrorCode(error instanceof ApiException ? error.code : "INTERNAL");
    }
  }, [chapterId, storyId, easier]);

  const togglePinned = useCallback(async () => {
    if (!chapterId) return;
    await setChapterPinned(chapterId, !pinned);
    setPinned(!pinned);
  }, [chapterId, pinned]);

  return { easier, pinned, errorCode, toggleEasier, togglePinned };
}
