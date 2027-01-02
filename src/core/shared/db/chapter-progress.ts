import { eq } from "drizzle-orm";
import { db } from "./client";
import { bookProgress, chapterProgress } from "./schema";

export async function getChapterProgress(chapterId: string): Promise<LocalChapterProgress | null> {
  const rows = await db.select().from(chapterProgress).where(eq(chapterProgress.chapterId, chapterId)).limit(1);
  const row = rows[0];
  return row ? { ...row, tappedUnitIds: JSON.parse(row.tappedUnitIds) as string[] } : null;
}

export async function saveChapterProgress(row: LocalChapterProgress): Promise<void> {
  const values = { ...row, tappedUnitIds: JSON.stringify(row.tappedUnitIds) };
  await db.insert(chapterProgress).values(values).onConflictDoUpdate({ target: chapterProgress.chapterId, set: values });
}

export async function getBookProgress(storyId: string): Promise<BookProgress | null> {
  const rows = await db.select().from(bookProgress).where(eq(bookProgress.storyId, storyId)).limit(1);
  return rows[0] ?? null;
}

export async function saveBookProgress(row: BookProgress): Promise<void> {
  await db.insert(bookProgress).values(row).onConflictDoUpdate({ target: bookProgress.storyId, set: row });
}

export async function listBookProgress(): Promise<BookProgress[]> {
  return db.select().from(bookProgress);
}

export async function listChapterProgress(): Promise<LocalChapterProgress[]> {
  const rows = await db.select().from(chapterProgress);
  return rows.map((row) => ({ ...row, tappedUnitIds: JSON.parse(row.tappedUnitIds) as string[] }));
}
