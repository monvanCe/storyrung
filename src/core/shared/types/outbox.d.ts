interface OutboxItem {
  id: string;                   // SyncEvent.id ile aynı
  type: SyncEventType;
  payload: string;              // JSON
  occurredAt: string;
  attempts: number;
  lastError: string | null;
}

type SyncEventType =
  | "word_seen" | "word_tapped" | "word_marked"
  | "chapter_started" | "chapter_progress" | "chapter_finished"
  | "questions_answered";     // seviye değişikliği olay değil, POST /v1/level/change ile
