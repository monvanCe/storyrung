import {
  getBookProgress,
  listBookProgress,
  saveBookProgress,
} from "@/core/shared/db";
import { BOOKS_PER_RUNG } from "../consts/ladder";
import { applyChapterFinished, filledSegments } from "../utils/book-progress";

export async function recordBookChapterFinished(
  story: StorySummary,
): Promise<BookProgress> {
  const updated = applyChapterFinished(
    await getBookProgress(story.id),
    story,
    new Date().toISOString(),
  );
  await saveBookProgress(updated);
  return updated;
}

export async function loadFilledSegments(): Promise<number> {
  return filledSegments(await listBookProgress(), BOOKS_PER_RUNG);
}
