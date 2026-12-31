import { http, send } from "@/core/shared/api";

export function getStory(storyId: string): Promise<StoryDetail> {
  return http.get<StoryDetail>(`/stories/${storyId}`);
}

export function getChapter(chapterId: string, etag?: string) {
  return send<Chapter>("GET", `/chapters/${chapterId}`, { ifNoneMatch: etag });
}
