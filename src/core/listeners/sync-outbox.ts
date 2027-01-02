import { ApiException, postEvents } from "../shared/api";
import { deleteOutbox, listOutbox, markOutboxFailed } from "../shared/db";

export const BATCH_SIZE = 500;

// Outbox'ı 500'lük paketlerle yollar. İşlenen, tekrar gelen (duplicates) ve kalıcı reddedilen olaylar silinir; ağ hatasında olaylar kalır.
export async function flushOutbox(): Promise<void> {
  for (;;) {
    const batch = await listOutbox(BATCH_SIZE);
    if (batch.length === 0) return;
    let ack: SyncAck;
    try {
      ack = await postEvents(batch);
    } catch (error) {
      await markOutboxFailed(
        batch.map((event) => event.id),
        error instanceof ApiException ? error.code : "UNKNOWN",
      );
      throw error;
    }
    const done = [...ack.accepted, ...ack.duplicates, ...ack.rejected.map((item) => item.id)];
    await deleteOutbox(done);
    if (done.length === 0) return;
  }
}
