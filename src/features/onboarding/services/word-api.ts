import { http } from "@/core/shared/api";

export function getWordDetail(unitId: string): Promise<WordDetail> {
  return http.get<WordDetail>(`/words/${unitId}`);
}
