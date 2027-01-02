import { cleanupOldChapters, prefetchUpcoming } from "@/shared/chapter-download";
import { flushOutbox } from "./sync-outbox";
import { pullChanges } from "./sync-changes";

let running: Promise<{ changed: boolean; accountChanged: boolean }> | null = null;

// Önce yerel olayları yollar, sonra sunucudaki değişiklikleri alır. Aynı anda tek senkron çalışır.
// Önceden indirme ve temizlik yalnızca senkron başarılı olursa (ağ var demektir) çalışır; hataları senkronu bozmaz.
export function runSync(): Promise<{ changed: boolean; accountChanged: boolean }> {
  running ??= (async () => {
    await flushOutbox();
    const result = await pullChanges();
    await Promise.allSettled([prefetchUpcoming(), cleanupOldChapters()]);
    return result;
  })().finally(() => {
    running = null;
  });
  return running;
}
