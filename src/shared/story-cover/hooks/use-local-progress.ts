import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { listBookProgress } from "@/core/shared/db";

// Yerel kitap ilerlemesi (storyId → biten bölüm sayısı). Ekran her odaklandığında tazelenir.
export function useLocalProgress(): Map<string, number> {
  const [progress, setProgress] = useState<Map<string, number>>(new Map());
  useFocusEffect(
    useCallback(() => {
      listBookProgress().then((rows) =>
        setProgress(
          new Map(rows.map((row) => [row.storyId, row.chaptersFinished])),
        ),
      );
    }, []),
  );
  return progress;
}
