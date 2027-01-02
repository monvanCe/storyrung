import { notifyEnqueued } from "./outbox-listeners";

const webOutbox = new Map<string, { event: SyncEventInput; attempts: number; lastError: string | null }>();

export async function enqueueEvent(event: SyncEventInput): Promise<void> {
  webOutbox.set(event.id, { event, attempts: 0, lastError: null });
  notifyEnqueued(event);
}

export async function listOutbox(limit: number): Promise<SyncEventInput[]> {
  return [...webOutbox.values()]
    .map((item) => item.event)
    .sort((a, b) => a.occurredAt.localeCompare(b.occurredAt))
    .slice(0, limit);
}

export async function deleteOutbox(ids: string[]): Promise<void> {
  ids.forEach((id) => webOutbox.delete(id));
}

export async function markOutboxFailed(ids: string[], error: string): Promise<void> {
  ids.forEach((id) => {
    const item = webOutbox.get(id);
    if (item) webOutbox.set(id, { ...item, attempts: item.attempts + 1, lastError: error });
  });
}
