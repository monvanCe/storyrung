import { http } from "@/core/shared/api";
import { deleteChapterRecords, listChapterHeaders, listChapterProgress } from "@/core/shared/db";
import { PREFETCH_NEXT_CHAPTERS } from "../consts/download";
import { expiredChapterIds, newestChapterId, nextChapterIds } from "../utils/chapter-selection";
import { ensureChapter, loadStory } from "./chapter-repository";

async function myLibrary(filter: "in_progress" | "following"): Promise<LibraryItem[]> {
  return (await http.get<Page<LibraryItem>>("/me/library", { query: { filter } })).items;
}

// Arka planda: takip edilen serinin yeni bölümü ve devam eden kitapların sonraki 2 bölümü.
export async function prefetchUpcoming(): Promise<void> {
  const started = new Set((await listChapterProgress()).map((row) => row.chapterId));
  const ids = new Set<string>();

  for (const item of await myLibrary("in_progress")) {
    const chapters = item.series
      ? (await http.get<SeriesDetail>(`/series/${item.series.id}`)).chapters
      : item.story
        ? (await loadStory(item.story.id)).chapters
        : [];
    nextChapterIds(chapters, started, PREFETCH_NEXT_CHAPTERS).forEach((id) => ids.add(id));
  }
  for (const item of await myLibrary("following")) {
    if (!item.series) continue;
    const newest = newestChapterId((await http.get<SeriesDetail>(`/series/${item.series.id}`)).chapters);
    if (newest) ids.add(newest);
  }
  for (const id of ids) await ensureChapter(id);
}

// Pinlenmemiş, 30 gündür açılmayan bölümleri siler.
export async function cleanupOldChapters(): Promise<void> {
  const progress = new Map((await listChapterProgress()).map((row) => [row.chapterId, row.updatedAt]));
  await deleteChapterRecords(expiredChapterIds(await listChapterHeaders(), progress, Date.now()));
}
