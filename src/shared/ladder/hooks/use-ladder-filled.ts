import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { loadFilledSegments } from "../services/book-progress";

// Yerelde seviye hesabına sayılan kitapların basamak parçası sayısı (en çok 5).
export function useLadderFilled(): number {
  const [filled, setFilled] = useState(0);
  useFocusEffect(
    useCallback(() => {
      loadFilledSegments().then(setFilled);
    }, []),
  );
  return filled;
}
