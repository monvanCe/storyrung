import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { listUserWords } from "@/core/shared/db";
import { useSession } from "@/core/shared/session";
import { getMyWords } from "../services/words-api";
import { mergeWords } from "../utils/merge-words";

function useStatusPages(status: WordStatus, language: LanguageCode) {
  return useInfiniteQuery({
    queryKey: ["my-words", language, status],
    queryFn: ({ pageParam }) => getMyWords(status, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  });
}

// Üç sekmenin listesi (her biri sayfalı) ve gökyüzü için hepsinin birleşimi; yerel durumlar üstüne bindirilir.
export function useWordLists() {
  const { state } = useSession();
  const language = state.targetLanguage;
  const pages = { new: useStatusPages("new", language), learning: useStatusPages("learning", language), known: useStatusPages("known", language) };
  const local = useQuery({
    queryKey: ["local-words", language],
    queryFn: async () => new Map((await listUserWords(language)).map((word) => [word.unitId, word])),
  });
  useFocusEffect(
    useCallback(() => {
      void local.refetch();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );
  const all = mergeWords(Object.values(pages).flatMap((query) => query.data?.pages.flatMap((page) => page.items) ?? []), local.data ?? new Map());
  const lists: Record<WordStatus, UserWordListItem[]> = {
    new: all.filter((word) => word.status === "new"),
    learning: all.filter((word) => word.status === "learning"),
    known: all.filter((word) => word.status === "known"),
  };
  return { pages, lists, all, language };
}
