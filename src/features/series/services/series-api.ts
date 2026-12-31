import { http } from "@/core/shared/api";

export function getSeries(id: string): Promise<SeriesDetail> {
  return http.get<SeriesDetail>(`/series/${id}`);
}

export function setFollow(
  id: string,
  follow: boolean,
): Promise<{ following: boolean }> {
  return follow
    ? http.post<{ following: boolean }>(`/series/${id}/follow`)
    : http.delete<{ following: boolean }>(`/series/${id}/follow`);
}
