import { http } from "@/core/shared/api";

export function getLevelStatus(): Promise<LevelStatus> {
  return http.get<LevelStatus>("/level/status");
}
