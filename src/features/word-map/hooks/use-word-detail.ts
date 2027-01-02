import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserWord } from "@/core/shared/db";
import { useSession } from "@/core/shared/session";
import { recordMark } from "@/shared/word-progress";
import { getWord } from "../services/words-api";

// Kelime detayı (sunucu) ile yerel durum birleşimi; "Biliyorum / Öğreniyorum" yerele yazılır ve outbox'a girer.
export function useWordDetail(unitId: string) {
  const { state } = useSession();
  const client = useQueryClient();
  const language = state.targetLanguage;
  const detail = useQuery({ queryKey: ["word", unitId], queryFn: () => getWord(unitId), staleTime: Infinity, retry: false });
  const local = useQuery({ queryKey: ["local-word", language, unitId], queryFn: () => getUserWord(language, unitId) });
  const mark = useMutation({
    mutationFn: (status: "known" | "learning") => {
      const unit = detail.data!.unit;
      return recordMark(language, { unitId: unit.id, unitType: unit.type, text: unit.text }, status);
    },
    onSuccess: () => Promise.all([client.invalidateQueries({ queryKey: ["local-word", language, unitId] }), client.invalidateQueries({ queryKey: ["local-words", language] })]),
  });
  const word = local.data ?? detail.data?.userWord ?? null;
  return { detail, word, mark: mark.mutate };
}
