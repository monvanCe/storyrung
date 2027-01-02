import { useEffect, useRef } from "react";
import type { FlatList } from "react-native";

// "Cümleye git": bölüm açılınca verilen cümlenin paragrafına kaydırır (cümle yoksa başta kalır).
export function useScrollToSentence(chapter: Chapter | null, sentenceId: string | undefined) {
  const listRef = useRef<FlatList<Paragraph>>(null);
  const done = useRef(false);
  useEffect(() => {
    if (!chapter || !sentenceId || done.current) return;
    const index = chapter.paragraphs.findIndex((paragraph) => paragraph.sentences.some((sentence) => sentence.id === sentenceId));
    if (index <= 0) return;
    done.current = true;
    const timer = setTimeout(() => listRef.current?.scrollToIndex({ index, animated: false }), 50);
    return () => clearTimeout(timer);
  }, [chapter, sentenceId]);
  // Ölçülmemiş satıra atlanamazsa önce yaklaşık konuma gider, satır ölçülünce yeniden dener.
  const onScrollToIndexFailed = (info: { index: number; averageItemLength: number }) => {
    listRef.current?.scrollToOffset({ offset: info.index * info.averageItemLength, animated: false });
    setTimeout(() => listRef.current?.scrollToIndex({ index: info.index, animated: false }), 100);
  };
  return { listRef, onScrollToIndexFailed };
}
