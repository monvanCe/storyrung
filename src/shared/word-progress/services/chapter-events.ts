import {
  enqueueEvent,
  getChapterProgress,
  listUserWords,
  saveChapterProgress,
  saveUserWord,
} from "@/core/shared/db";
import { chapterUnits } from "../utils/chapter-units";
import {
  chapterFinishedEvent,
  chapterStartedEvent,
  questionsAnsweredEvent,
  wordSeenEvent,
} from "../utils/events";
import { applySeenInChapter } from "../utils/word-rules";

function blankProgress(chapterId: string, now: string): LocalChapterProgress {
  return {
    chapterId,
    startedAt: now,
    finishedAt: null,
    lastSentenceId: null,
    tapCount: 0,
    newWordTapCount: 0,
    questionsCorrect: null,
    questionsTotal: null,
    tappedUnitIds: [],
    updatedAt: now,
  };
}

// Bölüm ilk açıldığında bir kez kaydedilir; sonraki açılışlar sayaçları sıfırlamaz.
export async function recordChapterStarted(chapterId: string): Promise<void> {
  if (await getChapterProgress(chapterId)) return;
  const now = new Date().toISOString();
  await saveChapterProgress(blankProgress(chapterId, now));
  await enqueueEvent(chapterStartedEvent(chapterId, now));
}

export async function recordChapterTap(
  chapterId: string,
  unitId: string,
  isNew: boolean,
): Promise<void> {
  const now = new Date().toISOString();
  const progress =
    (await getChapterProgress(chapterId)) ?? blankProgress(chapterId, now);
  await saveChapterProgress({
    ...progress,
    tapCount: progress.tapCount + 1,
    newWordTapCount: progress.newWordTapCount + (isNew ? 1 : 0),
    tappedUnitIds: progress.tappedUnitIds.includes(unitId)
      ? progress.tappedUnitIds
      : [...progress.tappedUnitIds, unitId],
    updatedAt: now,
  });
}

// Bölümü bitirir: dokunulmayan birimleri "görüldü" sayar, olayları outbox'a yazar. Aynı bölüm iki kez bitmez.
export async function finishChapter(
  chapter: Chapter,
  language: LanguageCode,
): Promise<{ progress: LocalChapterProgress; firstTime: boolean }> {
  const existing = await getChapterProgress(chapter.id);
  if (existing?.finishedAt) return { progress: existing, firstTime: false };

  const now = new Date().toISOString();
  const progress = existing ?? blankProgress(chapter.id, now);
  const words = new Map(
    (await listUserWords(language)).map((word) => [word.unitId, word]),
  );
  const seen = applySeenInChapter(
    words,
    language,
    chapterUnits(chapter),
    new Set(progress.tappedUnitIds),
    now,
  );
  for (const word of seen) {
    await saveUserWord(word);
    await enqueueEvent(wordSeenEvent(word, chapter.id, now));
  }

  const durationSec = Math.max(
    1,
    Math.round((Date.parse(now) - Date.parse(progress.startedAt)) / 1000),
  );
  const finished = { ...progress, finishedAt: now, updatedAt: now };
  await saveChapterProgress(finished);
  await enqueueEvent(chapterFinishedEvent(finished, durationSec, now));
  return { progress: finished, firstTime: true };
}

export async function recordAnswers(
  chapterId: string,
  answers: { questionId: string; chosenIndex: number }[],
  correct: number,
): Promise<void> {
  const now = new Date().toISOString();
  const progress =
    (await getChapterProgress(chapterId)) ?? blankProgress(chapterId, now);
  await saveChapterProgress({
    ...progress,
    questionsCorrect: correct,
    questionsTotal: answers.length,
    updatedAt: now,
  });
  await enqueueEvent(questionsAnsweredEvent(chapterId, answers, now));
}
