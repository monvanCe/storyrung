import { http } from "./http-client";

export function postEvents(events: SyncEventInput[]): Promise<SyncAck> {
  return http.post<SyncAck>("/sync/events", { body: { events } satisfies SyncEventsRequest });
}

export function getChanges(since: string | null): Promise<SyncChanges> {
  return http.get<SyncChanges>("/sync/changes", { query: { since: since ?? undefined } });
}
