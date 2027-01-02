import { RETENTION_DAYS } from "../consts/download";

const DAY_MS = 24 * 60 * 60 * 1000;

// Devam eden kitapta okunan son bölümden sonraki yayınlanmış `count` bölüm.
export function nextChapterIds(chapters: ChapterSummary[], startedIds: Set<string>, count: number): string[] {
  const published = chapters.filter((chapter) => chapter.isPublished).sort((a, b) => a.index - b.index);
  const current = published.reduce((found, chapter, position) => (startedIds.has(chapter.id) ? position : found), -1);
  if (current < 0) return [];
  return published.slice(current + 1, current + 1 + count).map((chapter) => chapter.id);
}

// Takip edilen serinin en yeni yayınlanmış bölümü.
export function newestChapterId(chapters: ChapterSummary[]): string | null {
  const published = chapters.filter((chapter) => chapter.isPublished).sort((a, b) => a.index - b.index);
  return published[published.length - 1]?.id ?? null;
}

// Son açılış: indirme ile bölüm ilerlemesinin (açıp okuma, dokunma) en geç olanı. Pinli bölümler silinmez.
export function expiredChapterIds(
  headers: LocalChapterHeader[],
  progressUpdatedAt: Map<string, string>,
  now: number,
): string[] {
  return headers
    .filter((header) => {
      if (header.pinned) return false;
      const lastOpened = Math.max(Date.parse(header.downloadedAt), Date.parse(progressUpdatedAt.get(header.id) ?? header.downloadedAt));
      return now - lastOpened > RETENTION_DAYS * DAY_MS;
    })
    .map((header) => header.id);
}
