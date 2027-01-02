import { useQuery } from "@tanstack/react-query";
import { listBookProgress, listChapterProgress } from "@/core/shared/db";
import { useSession } from "@/core/shared/session";
import { getLevelStatus } from "../services/level-status-api";
import { localStatus, mergeStatus } from "../utils/merge-status";

// Seviye durumu: sunucudan; bağlantı yoksa yerel kayıtlardan. Öneri (`suggestion`) yalnız sunucudan gelir.
export function useLevelStatus(): { status: LevelStatusView | undefined; isPending: boolean; refetch: () => void } {
  const { state } = useSession();
  const server = useQuery({ queryKey: ["level-status"], queryFn: getLevelStatus, retry: false });
  const local = useQuery({
    queryKey: ["level-status-local", state.targetLanguage, state.level],
    queryFn: async () =>
      localStatus({ level: state.level, language: state.targetLanguage, books: await listBookProgress(), chapters: await listChapterProgress() }),
  });
  const status = local.data ? mergeStatus(server.data, local.data) : undefined;
  return { status, isPending: local.isPending || (server.isPending && !server.isError), refetch: () => void server.refetch() };
}
