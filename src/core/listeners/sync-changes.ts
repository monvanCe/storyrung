import { getChanges } from "../shared/api";
import {
  getBookProgress,
  getChapterProgress,
  getMeta,
  getUserWord,
  saveBookProgress,
  saveChapterProgress,
  saveUserWord,
  setMeta,
} from "../shared/db";
import { mergeBook, mergeChapter, mergeWord } from "./merge-changes";

async function apply(changes: SyncChanges): Promise<void> {
  for (const word of changes.userWords) {
    const merged = mergeWord(await getUserWord(word.language, word.unitId), word);
    if (merged) await saveUserWord(merged);
  }
  for (const row of changes.chapterProgress) {
    const merged = mergeChapter(await getChapterProgress(row.chapterId), row);
    if (merged) await saveChapterProgress(merged);
  }
  for (const row of changes.bookProgress) {
    const merged = mergeBook(await getBookProgress(row.storyId), row);
    if (merged) await saveBookProgress(merged);
  }
}

// `since` ile diğer cihazların değişikliklerini sayfa sayfa alır ve yerele yazar. Profil ya da plan değiştiyse true döner.
export async function pullChanges(): Promise<{ changed: boolean; accountChanged: boolean }> {
  let since = await getMeta("lastSyncAt");
  let changed = false;
  let accountChanged = false;
  for (;;) {
    const page = await getChanges(since);
    await apply(page);
    changed ||= page.userWords.length + page.chapterProgress.length + page.bookProgress.length > 0;
    accountChanged ||= page.profile !== null || page.entitlement !== null;
    since = page.serverTime;
    await setMeta("lastSyncAt", since);
    if (!page.hasMore) return { changed, accountChanged };
  }
}
