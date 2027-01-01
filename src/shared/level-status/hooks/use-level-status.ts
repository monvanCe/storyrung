import { useQuery } from "@tanstack/react-query";
import { getLevelStatus } from "../services/level-status-api";

export function useLevelStatus() {
  return useQuery({ queryKey: ["level-status"], queryFn: getLevelStatus });
}
