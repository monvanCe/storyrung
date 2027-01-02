import { useQuery } from "@tanstack/react-query";
import { getWord } from "../services/word-api";

// Anlam kartındaki tür satırı ("fiil · geçmiş: flickered"): sunucunun sözlük kaydından gelir; gelene kadar null.
export function useWordKind(unitId: string | null): string | null {
  const query = useQuery({
    queryKey: ["word", unitId],
    queryFn: () => getWord(unitId as string),
    enabled: !!unitId,
    staleTime: Infinity,
    retry: false,
  });
  return query.data?.unit.pos ?? null;
}
