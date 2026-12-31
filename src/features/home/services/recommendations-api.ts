import { http } from "@/core/shared/api";

export async function getRecommendations(): Promise<RecommendationItem[]> {
  return (await http.get<{ items: RecommendationItem[] }>("/recommendations"))
    .items;
}
