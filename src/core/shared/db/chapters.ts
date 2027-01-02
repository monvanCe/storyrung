import { eq, inArray } from "drizzle-orm";
import { db } from "./client";
import { chapters, series, stories } from "./schema";

export async function getChapterRecord(id: string): Promise<LocalChapterRecord | null> {
  const rows = await db.select().from(chapters).where(eq(chapters.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function saveChapterRecord(record: LocalChapterRecord): Promise<void> {
  await db.insert(chapters).values(record).onConflictDoUpdate({ target: chapters.id, set: record });
}

export async function getStoryJson(id: string): Promise<string | null> {
  const rows = await db.select().from(stories).where(eq(stories.id, id)).limit(1);
  return rows[0]?.json ?? null;
}

export async function saveStoryJson(id: string, json: string): Promise<void> {
  const row = { id, json, updatedAt: new Date().toISOString() };
  await db.insert(stories).values(row).onConflictDoUpdate({ target: stories.id, set: row });
}

export async function saveSeriesJson(id: string, json: string): Promise<void> {
  const row = { id, json, updatedAt: new Date().toISOString() };
  await db.insert(series).values(row).onConflictDoUpdate({ target: series.id, set: row });
}

// "Çevrimdışı sakla": kayıt yerelde varsa sabitlenir ya da bırakılır.
export async function setChapterPinned(id: string, pinned: boolean): Promise<void> {
  await db.update(chapters).set({ pinned }).where(eq(chapters.id, id));
}

// Temizlik için yalnızca üstbilgi: bölüm JSON'u okunmaz.
export async function listChapterHeaders(): Promise<LocalChapterHeader[]> {
  return db
    .select({ id: chapters.id, storyId: chapters.storyId, pinned: chapters.pinned, downloadedAt: chapters.downloadedAt })
    .from(chapters);
}

export async function deleteChapterRecords(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await db.delete(chapters).where(inArray(chapters.id, ids));
}
