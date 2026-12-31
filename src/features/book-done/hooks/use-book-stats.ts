import { useEffect, useState } from "react";
import { loadChapter } from "@/shared/chapter-download";
import { loadFilledSegments } from "@/shared/ladder";
import { chapterUnits } from "@/shared/word-progress";

interface BookStats {
  chapters: number;
  newWords: number;
  knownPercent: number;
  filled: number;
}

// Kitabın bölümlerini (yerelde indirilmiş) tarayıp özet sayıları çıkarır.
export function useBookStats(detail: StoryDetail, words: Map<string, UserWord>): BookStats | null {
  const [base, setBase] = useState<{ newWords: number; unitIds: string[]; filled: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      Promise.all(detail.chapters.map((chapter) => loadChapter(chapter.id))),
      loadFilledSegments(),
    ]).then(([chapters, filled]) => {
      if (cancelled) return;
      const unitIds = new Set(chapters.flatMap((chapter) => chapterUnits(chapter).map((unit) => unit.unitId)));
      setBase({
        newWords: new Set(chapters.flatMap((chapter) => chapter.newUnitIds)).size,
        unitIds: [...unitIds],
        filled,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [detail]);

  if (!base) return null;
  const known = base.unitIds.filter((unitId) => words.get(unitId)?.status === "known").length;
  return {
    chapters: detail.chapters.length,
    newWords: base.newWords,
    knownPercent: base.unitIds.length ? Math.round((known / base.unitIds.length) * 100) : 0,
    filled: base.filled,
  };
}
