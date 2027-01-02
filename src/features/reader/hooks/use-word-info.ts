import { useQuery } from "@tanstack/react-query";
import { getWord } from "../services/word-api";

// Anlam kartındaki tür satırı ("fiil · geçmiş: flickered") ve genel anlam (baseGloss): sunucunun sözlük kaydından gelir; gelene kadar null.
export function useWordInfo(unitId: string | null): { kind: string | null; baseGloss: string | null } {
  const query = useQuery({
    queryKey: ["word", unitId],
    queryFn: () => getWord(unitId as string),
    enabled: !!unitId,
    staleTime: Infinity,
    retry: false,
  });
  return { kind: query.data?.unit.pos ?? null, baseGloss: query.data?.unit.baseGloss || null };
}
