// Kısa kitap bitince, orta ve uzun kitap yarısı geçilince seviye hesabına sayılır.
export function countsForLevel(
  length: StoryLength,
  chaptersFinished: number,
  chapterCount: number,
): boolean {
  if (chapterCount <= 0) return false;
  if (length === "short") return chaptersFinished >= chapterCount;
  return chaptersFinished * 2 >= chapterCount;
}

// Bir bölüm bittiğinde kitap ilerlemesini hesaplar; kitabın son bölümü bitince finishedAt dolar.
export function applyChapterFinished(
  current: BookProgress | null,
  story: StorySummary,
  now: string,
): BookProgress {
  const chaptersFinished = Math.min(
    (current?.chaptersFinished ?? 0) + 1,
    story.chapterCount,
  );
  const finished = chaptersFinished >= story.chapterCount;
  return {
    storyId: story.id,
    chaptersFinished,
    finishedAt: current?.finishedAt ?? (finished ? now : null),
    countsForLevel: countsForLevel(
      story.length,
      chaptersFinished,
      story.chapterCount,
    ),
    updatedAt: now,
  };
}

export function filledSegments(
  books: BookProgress[],
  segmentCount: number,
): number {
  return Math.min(
    books.filter((book) => book.countsForLevel).length,
    segmentCount,
  );
}
