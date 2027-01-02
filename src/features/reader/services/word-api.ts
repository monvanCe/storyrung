import { http } from "@/core/shared/api";

export function getWord(unitId: string): Promise<WordDetail> {
  return http.get<WordDetail>(`/words/${unitId}`);
}
