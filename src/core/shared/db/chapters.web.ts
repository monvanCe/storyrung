// Web demosunda SQLite yok: bölümler bellekte tutulur (sayfa yenilenince yeniden iner).
const chapterRecords = new Map<string, LocalChapterRecord>();
const storyJson = new Map<string, string>();
const seriesJson = new Map<string, string>();

export async function getChapterRecord(id: string): Promise<LocalChapterRecord | null> {
  return chapterRecords.get(id) ?? null;
}

export async function saveChapterRecord(record: LocalChapterRecord): Promise<void> {
  chapterRecords.set(record.id, record);
}

export async function getStoryJson(id: string): Promise<string | null> {
  return storyJson.get(id) ?? null;
}

export async function saveStoryJson(id: string, json: string): Promise<void> {
  storyJson.set(id, json);
}

export async function saveSeriesJson(id: string, json: string): Promise<void> {
  seriesJson.set(id, json);
}

export async function setChapterPinned(id: string, pinned: boolean): Promise<void> {
  const record = chapterRecords.get(id);
  if (record) chapterRecords.set(id, { ...record, pinned });
}

export async function listChapterHeaders(): Promise<LocalChapterHeader[]> {
  return [...chapterRecords.values()].map(({ id, storyId, pinned, downloadedAt }) => ({ id, storyId, pinned, downloadedAt }));
}

export async function deleteChapterRecords(ids: string[]): Promise<void> {
  ids.forEach((id) => chapterRecords.delete(id));
}
