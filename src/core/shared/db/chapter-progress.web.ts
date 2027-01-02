const chapters = new Map<string, LocalChapterProgress>();
const books = new Map<string, BookProgress>();

export async function getChapterProgress(chapterId: string): Promise<LocalChapterProgress | null> {
  return chapters.get(chapterId) ?? null;
}

export async function saveChapterProgress(row: LocalChapterProgress): Promise<void> {
  chapters.set(row.chapterId, row);
}

export async function getBookProgress(storyId: string): Promise<BookProgress | null> {
  return books.get(storyId) ?? null;
}

export async function saveBookProgress(row: BookProgress): Promise<void> {
  books.set(row.storyId, row);
}

export async function listBookProgress(): Promise<BookProgress[]> {
  return [...books.values()];
}

export async function listChapterProgress(): Promise<LocalChapterProgress[]> {
  return [...chapters.values()];
}
