import { asc, inArray, sql } from "drizzle-orm";
import { db } from "./client";
import { notifyEnqueued } from "./outbox-listeners";
import { outbox } from "./schema";

export async function enqueueEvent(event: SyncEventInput): Promise<void> {
  await db.insert(outbox).values({
    id: event.id,
    type: event.type,
    payload: JSON.stringify(event.payload),
    occurredAt: event.occurredAt,
  });
  notifyEnqueued(event);
}

// En eski olaydan başlayarak en fazla `limit` olay.
export async function listOutbox(limit: number): Promise<SyncEventInput[]> {
  const rows = await db.select().from(outbox).orderBy(asc(outbox.occurredAt)).limit(limit);
  return rows.map((row) => ({ id: row.id, occurredAt: row.occurredAt, type: row.type, payload: JSON.parse(row.payload) }) as SyncEventInput);
}

export async function deleteOutbox(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await db.delete(outbox).where(inArray(outbox.id, ids));
}

export async function markOutboxFailed(ids: string[], error: string): Promise<void> {
  if (ids.length === 0) return;
  await db
    .update(outbox)
    .set({ attempts: sql`${outbox.attempts} + 1`, lastError: error })
    .where(inArray(outbox.id, ids));
}
