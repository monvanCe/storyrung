import { ApiException } from "@/core/shared/api";
import {
  getChapterRecord,
  getStoryJson,
  saveChapterRecord,
  saveStoryJson,
} from "@/core/shared/db";
import { getChapter, getStory } from "./chapter-api";

async function download(
  chapterId: string,
  etag?: string,
  pinned = false,
): Promise<Chapter | null> {
  const response = await getChapter(chapterId, etag);
  if (response.status === 304 || !response.data) return null;
  const chapter = response.data;
  const json = JSON.stringify(chapter);
  await saveChapterRecord({
    id: chapter.id,
    storyId: chapter.storyId,
    contentVersion: chapter.contentVersion,
    json,
    downloadedAt: new Date().toISOString(),
    sizeBytes: json.length,
    pinned,
    glossLanguage: chapter.glossLanguage,
    language: chapter.language,
    etag: response.etag,
  });
  return chapter;
}

// Önce yerelden okur (çevrimdışı çalışır); yerelde varsa arkada ETag ile yeniden doğrular.
export async function loadChapter(chapterId: string): Promise<Chapter> {
  const record = await getChapterRecord(chapterId);
  if (record) {
    download(chapterId, record.etag ?? undefined, record.pinned).catch(() => undefined);
    return JSON.parse(record.json) as Chapter;
  }
  const chapter = await download(chapterId);
  if (!chapter)
    throw new ApiException({
      status: 304,
      code: "INTERNAL",
      message: "empty chapter",
    });
  return chapter;
}

// Önceden indirme: yerelde yoksa indirir (pinlemez); varsa dokunmaz.
export async function ensureChapter(chapterId: string): Promise<void> {
  if (await getChapterRecord(chapterId)) return;
  await download(chapterId);
}

export async function loadStory(storyId: string): Promise<StoryDetail> {
  try {
    const detail = await getStory(storyId);
    await saveStoryJson(storyId, JSON.stringify(detail));
    return detail;
  } catch (error) {
    const cached = await getStoryJson(storyId);
    if (cached && error instanceof ApiException && error.code === "NETWORK") {
      return JSON.parse(cached) as StoryDetail;
    }
    throw error;
  }
}

export async function isChapterPinned(chapterId: string): Promise<boolean> {
  return (await getChapterRecord(chapterId))?.pinned ?? false;
}
