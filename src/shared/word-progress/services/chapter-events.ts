import { enqueueEvent } from "@/core/shared/db";
import { chapterStartedEvent } from "../utils/events";

export function recordChapterStarted(chapterId: string): Promise<void> {
  return enqueueEvent(chapterStartedEvent(chapterId, new Date().toISOString()));
}
