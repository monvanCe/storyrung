import { onlineManager, useQueryClient } from "@tanstack/react-query";
import { useNetworkState } from "expo-network";
import { useCallback, useEffect } from "react";
import { AppState } from "react-native";
import { getMe } from "../shared/api";
import { onEnqueue } from "../shared/db";
import { useSession } from "../shared/session";
import { runSync } from "./run-sync";

// Senkron köprüsü: uygulama ön plana gelince, internet geri gelince ve bölüm bitince outbox gider, diğer cihazın değişikliği gelir.
export function useSyncBridge(): void {
  const { state, setMe, setOnline } = useSession();
  const client = useQueryClient();
  const network = useNetworkState();
  const online = network.isInternetReachable ?? network.isConnected ?? true;
  const signedIn = state.userId !== null;
  const ready = signedIn && online;

  useEffect(() => {
    if (network.isConnected === undefined) return;
    setOnline(online);
    onlineManager.setOnline(online);
  }, [online, network.isConnected, setOnline]);

  const sync = useCallback(async () => {
    if (!ready) return;
    try {
      const { changed, accountChanged } = await runSync();
      if (accountChanged) setMe(await getMe());
      if (changed) await client.invalidateQueries();
    } catch {
      // Ağ yoksa olaylar outbox'ta kalır; sonraki tetikte yeniden denenir.
    }
  }, [ready, client, setMe]);

  useEffect(() => {
    if (ready) void sync();
  }, [ready, sync]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (next) => {
      if (next === "active") void sync();
    });
    return () => subscription.remove();
  }, [sync]);

  useEffect(() => onEnqueue((event) => event.type === "chapter_finished" && void sync()), [sync]);
}
