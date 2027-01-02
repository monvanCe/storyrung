import { http } from "@/core/shared/api";
import { WORD_PAGE_SIZE } from "../consts/word-map";

export function getMyWords(status: WordStatus, cursor: string | null): Promise<Page<UserWordListItem>> {
  const query = `status=${status}&limit=${WORD_PAGE_SIZE}${cursor ? `&cursor=${cursor}` : ""}`;
  return http.get<Page<UserWordListItem>>(`/me/words?${query}`);
}

export function getWord(unitId: string): Promise<WordDetail> {
  return http.get<WordDetail>(`/words/${unitId}`);
}
