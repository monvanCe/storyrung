export const webOutbox: SyncEventInput[] = [];

export async function enqueueEvent(event: SyncEventInput): Promise<void> {
  webOutbox.push(event);
}
