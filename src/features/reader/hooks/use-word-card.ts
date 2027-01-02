import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "@/core/localization";
import { DEFAULT_ENCOUNTER_RULES, recordMark, recordTap, useUserWords } from "@/shared/word-progress";
import { buildMeaningCard } from "@/shared/word-card";
import { useWordKind } from "./use-word-kind";

interface Selection {
  segment: TextSegment;
  word: UserWord | null;
}

// Dokunma, kart modeli ve "Biliyorum / Öğreniyorum" akışı. Her şey önce yerelde güncellenir.
export function useWordCard(chapter: Chapter | null, language: LanguageCode) {
  const { t } = useTranslation();
  const { words, put } = useUserWords(language);
  const [selection, setSelection] = useState<Selection | null>(null);

  const lookups = useMemo(() => {
    const glosses = new Map(chapter?.glosses.map((gloss) => [gloss.id, gloss]));
    const sentences = new Map<string, Sentence>();
    chapter?.paragraphs.forEach((paragraph) =>
      paragraph.sentences.forEach((sentence) =>
        sentences.set(sentence.id, sentence),
      ),
    );
    return { glosses, sentences };
  }, [chapter]);

  const tap = useCallback(
    async (segment: TextSegment) => {
      if (!chapter || !segment.unit || !segment.glossId) return;
      if (selection?.segment.key === segment.key) {
        setSelection(null);
        return;
      }
      const updated = await recordTap(
        language,
        segment.unit,
        chapter.id,
        segment.sentenceId,
        segment.isNewInChapter,
      );
      put(updated);
      setSelection({ segment, word: updated });
    },
    [chapter, language, put, selection],
  );

  const mark = useCallback(
    async (status: "known" | "learning") => {
      if (!selection?.segment.unit) return;
      put(await recordMark(language, selection.segment.unit, status));
      setSelection(null);
    },
    [language, put, selection],
  );

  const kind = useWordKind(selection?.segment.unit?.unitId ?? null);
  const card = useMemo<MeaningCardModel | null>(() => {
    if (!selection?.segment.unit || !selection.segment.glossId) return null;
    const gloss = lookups.glosses.get(selection.segment.glossId);
    const sentence = lookups.sentences.get(selection.segment.sentenceId);
    if (!gloss || !sentence) return null;
    return buildMeaningCard({
      unit: selection.segment.unit,
      headword: selection.segment.text,
      gloss,
      glossLanguage: chapter?.glossLanguage ?? "tr",
      kind,
      sentenceTranslation: sentence.translation,
      word: selection.word,
      isNewInChapter: selection.segment.isNewInChapter,
      nextChapterIndex:
        chapter?.recurrenceHints.find((hint) => hint.unitId === selection.segment.unit?.unitId)?.nextChapterIndex ?? null,
      knownAfter: DEFAULT_ENCOUNTER_RULES.knownAfter,
      t: (key, values) => t(key as never, values),
    });
  }, [selection, lookups, kind, chapter, t]);

  return {
    words,
    card,
    selectedKey: selection?.segment.key ?? null,
    tap,
    mark,
    close: () => setSelection(null),
  };
}
