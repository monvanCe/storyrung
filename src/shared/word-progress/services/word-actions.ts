import { enqueueEvent, getUserWord, saveUserWord } from "@/core/shared/db";
import { applyMark, applyTap } from "../utils/word-rules";
import { wordMarkedEvent, wordTappedEvent } from "../utils/events";

export async function recordTap(
  language: LanguageCode,
  unit: WordUnit,
  chapterId: string,
  sentenceId: string,
): Promise<UserWord> {
  const now = new Date().toISOString();
  const updated = applyTap(await getUserWord(language, unit.unitId), language, unit, now);
  await saveUserWord(updated);
  await enqueueEvent(wordTappedEvent(unit, chapterId, sentenceId, now));
  return updated;
}

export async function recordMark(
  language: LanguageCode,
  unit: WordUnit,
  status: "known" | "learning",
): Promise<UserWord> {
  const now = new Date().toISOString();
  const updated = applyMark(await getUserWord(language, unit.unitId), language, unit, status, now);
  await saveUserWord(updated);
  await enqueueEvent(wordMarkedEvent(unit, status, now));
  return updated;
}
