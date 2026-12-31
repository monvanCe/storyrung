import { db } from "./client";
import { outbox } from "./schema";

export async function enqueueEvent(event: SyncEventInput): Promise<void> {
  await db.insert(outbox).values({
    id: event.id,
    type: event.type,
    payload: JSON.stringify(event.payload),
    occurredAt: event.occurredAt,
  });
}
