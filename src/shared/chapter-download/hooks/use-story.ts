import { loadStory } from "../services/chapter-repository";
import { useLoader } from "./use-loader";

export function useStory(storyId: string) {
  return useLoader(() => loadStory(storyId));
}
