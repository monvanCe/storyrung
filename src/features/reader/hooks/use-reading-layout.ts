import { useSession } from "@/core/shared/session";
import { readingLayout } from "../utils/reading-layout";

export function useReadingLayout(): ReadingLayout {
  const { state, languages } = useSession();
  return readingLayout(state.targetLanguage, languages);
}
