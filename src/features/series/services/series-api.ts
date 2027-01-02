import { http } from "@/core/shared/api";

export function getSeries(id: string): Promise<SeriesDetail> {
  return http.get<SeriesDetail>(`/series/${id}`);
}

export function getStoryDetail(id: string): Promise<StoryDetail> {
  return http.get<StoryDetail>(`/stories/${id}`);
}

export function setFollow(id: string, follow: boolean): Promise<{ following: boolean }> {
  return follow
    ? http.post<{ following: boolean }>(`/series/${id}/follow`)
    : http.delete<{ following: boolean }>(`/series/${id}/follow`);
}

// Kişisel seri menüsü: duraklat/sürdür/bitir, sıradaki bölümü iste, hikayeyi sil.
export function setSeriesStatus(id: string, status: SeriesSummary["status"]): Promise<SeriesSummary> {
  return http.patch<SeriesSummary>(`/series/${id}`, { body: { status } });
}

export function requestNextChapter(id: string): Promise<JobAccepted> {
  return http.post<JobAccepted>(`/series/${id}/next`);
}

export function deleteStory(storyId: string): Promise<void> {
  return http.delete<void>(`/stories/${storyId}`);
}
