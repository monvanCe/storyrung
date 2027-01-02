import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { recordTap } from "@/shared/word-progress";
import { useChapter } from "@/shared/chapter-download";
import { getWordDetail } from "../services/word-api";
import { storyWords, type StoryWord } from "../utils/story-words";

// İlk hikâye: hangi kelime seçili, kart açık mı, ilk dokunuş oldu mu.
export function useFirstStory(chapterId: string) {
  const { state, reload } = useChapter(chapterId);
  const chapter = state.status === "ready" ? state.data : null;
  const [picked, setPicked] = useState<StoryWord | null>(null);
  const [tapped, setTapped] = useState(false);

  const paragraphs = useMemo(
    () =>
      chapter?.paragraphs.map((paragraph) =>
        paragraph.sentences.flatMap((sentence, index, all) => {
          const words = storyWords(sentence);
          // Cümleler arasında boşluk yoksa sonraki cümle yapışık görünür.
          if (index < all.length - 1) words[words.length - 1] = { ...words[words.length - 1], spaceAfter: true };
          return words;
        }),
      ) ?? [],
    [chapter],
  );
  const newUnits = useMemo(() => new Set(chapter?.newUnitIds ?? []), [chapter]);
  const hintKey = useMemo(
    () => paragraphs.flat().find((word) => word.unitId && newUnits.has(word.unitId))?.key ?? null,
    [paragraphs, newUnits],
  );

  const detail = useQuery({
    queryKey: ["word", picked?.unitId],
    queryFn: () => getWordDetail(picked!.unitId!),
    enabled: !!picked?.unitId,
  });

  const pick = useCallback(
    (word: StoryWord) => {
      if (!chapter || !word.unitId) return;
      const unitType = word.text.includes(" ") ? "phrase" : "lemma";
      recordTap(chapter.language, { unitId: word.unitId, unitType, text: word.text }, chapter.id, word.sentenceId, newUnits.has(word.unitId));
      setTapped(true);
      setPicked(word);
    },
    [chapter, newUnits],
  );

  const card = useMemo(() => {
    if (!chapter || !picked?.unitId) return null;
    const gloss = chapter.glosses.find((item) => item.id === picked.glossId);
    if (!gloss) return null;
    return {
      headword: detail.data?.unit.text ?? picked.text,
      kind: detail.data?.unit.pos ?? null,
      meaning: gloss.meaning,
      sentenceMeaning:
        chapter.paragraphs.flatMap((paragraph) => paragraph.sentences).find((sentence) => sentence.id === picked.sentenceId)?.translation ?? null,
    };
  }, [chapter, picked, detail.data]);

  return { state, reload, chapter, paragraphs, newUnits, hintKey, picked, tapped, card, pick, close: () => setPicked(null) };
}
