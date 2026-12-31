import { useCallback, useEffect, useState } from "react";
import { listUserWords } from "@/core/shared/db";

// Seçili hedef dildeki tüm kelime durumlarını yerelden okur; güncellemeler yerelde birleştirilir.
export function useUserWords(language: LanguageCode): {
  words: Map<string, UserWord>;
  put: (word: UserWord) => void;
} {
  const [words, setWords] = useState<Map<string, UserWord>>(new Map());

  useEffect(() => {
    let cancelled = false;
    listUserWords(language).then((list) => {
      if (!cancelled)
        setWords(new Map(list.map((word) => [word.unitId, word])));
    });
    return () => {
      cancelled = true;
    };
  }, [language]);

  const put = useCallback((word: UserWord) => {
    setWords((previous) => new Map(previous).set(word.unitId, word));
  }, []);

  return { words, put };
}
