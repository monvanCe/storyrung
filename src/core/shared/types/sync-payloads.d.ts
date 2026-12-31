type SyncEventInput =
  | { id: string; occurredAt: string; type: "word_seen";
      payload: { unitId: string; unitType: UnitType; chapterId: string } }
  | { id: string; occurredAt: string; type: "word_tapped";
      payload: { unitId: string; unitType: UnitType; chapterId: string; sentenceId: string } }
  | { id: string; occurredAt: string; type: "word_marked";
      payload: { unitId: string; unitType: UnitType; status: "known" | "learning" } }
  | { id: string; occurredAt: string; type: "chapter_started";
      payload: { chapterId: string } }
  | { id: string; occurredAt: string; type: "chapter_progress";
      payload: { chapterId: string; lastSentenceId: string } }
  | { id: string; occurredAt: string; type: "chapter_finished";
      payload: { chapterId: string; durationSec: number; tapCount: number; newWordTapCount: number } }
  | { id: string; occurredAt: string; type: "questions_answered";
      payload: { chapterId: string; answers: { questionId: string; chosenIndex: number }[] } };
