import { http } from "@/core/shared/api";

export async function getPlacement(): Promise<PlacementSentence[]> {
  const response = await http.get<{ sentences: PlacementSentence[] }>("/onboarding/placement");
  return response.sentences;
}

export function submitPlacement(request: PlacementRequest): Promise<PlacementResult> {
  return http.post<PlacementResult>("/onboarding/placement", { body: request });
}

export function getFirstStory(): Promise<{ story: StorySummary; chapterId: string }> {
  return http.get("/onboarding/first-story");
}
