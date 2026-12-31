import { loadChapter } from "../services/chapter-repository";
import { useLoader } from "./use-loader";

export function useChapter(chapterId: string) {
  return useLoader(() => loadChapter(chapterId));
}
