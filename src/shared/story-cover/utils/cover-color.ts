import { coverColors } from "@/core/shared/theme";

export function coverColor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return coverColors[hash % coverColors.length];
}
