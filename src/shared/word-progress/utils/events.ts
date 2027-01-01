import { uuid } from "@/core/shared/utils";

export function wordTappedEvent(
  unit: WordUnit,
  chapterId: string,
  sentenceId: string,
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "word_tapped",
    payload: {
      unitId: unit.unitId,
      unitType: unit.unitType,
      chapterId,
      sentenceId,
    },
  };
}

export function wordMarkedEvent(
  unit: WordUnit,
  status: "known" | "learning",
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "word_marked",
    payload: { unitId: unit.unitId, unitType: unit.unitType, status },
  };
}

export function chapterStartedEvent(
  chapterId: string,
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "chapter_started",
    payload: { chapterId },
  };
}

export function wordSeenEvent(
  word: UserWord,
  chapterId: string,
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "word_seen",
    payload: { unitId: word.unitId, unitType: word.unitType, chapterId },
  };
}

export function chapterFinishedEvent(
  progress: ChapterProgress,
  durationSec: number,
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "chapter_finished",
    payload: {
      chapterId: progress.chapterId,
      durationSec,
      tapCount: progress.tapCount,
      newWordTapCount: progress.newWordTapCount,
    },
  };
}

export function questionsAnsweredEvent(
  chapterId: string,
  answers: { questionId: string; chosenIndex: number }[],
  occurredAt: string,
): SyncEventInput {
  return {
    id: uuid(),
    occurredAt,
    type: "questions_answered",
    payload: { chapterId, answers },
  };
}
