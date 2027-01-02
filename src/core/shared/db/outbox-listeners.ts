type Listener = (event: SyncEventInput) => void;

const listeners = new Set<Listener>();

// Outbox'a yeni olay yazıldığında haber verir; senkron köprüsü bölüm bitişini buradan duyar.
export function onEnqueue(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifyEnqueued(event: SyncEventInput): void {
  listeners.forEach((listener) => listener(event));
}
