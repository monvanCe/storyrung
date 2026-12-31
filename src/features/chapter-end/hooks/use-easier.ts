import { router } from "expo-router";
import { useState } from "react";
import { ApiException } from "@/core/shared/api";
import { getEasier } from "@/shared/chapter-download";

// Kolay sürümü ister; hazırsa okuyucuya geçer.
export function useEasier(chapterId: string) {
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);

  const open = async () => {
    setLoading(true);
    setErrorCode(null);
    try {
      const easier = await getEasier(chapterId);
      router.replace(`/read/${easier.id}`);
    } catch (error) {
      setErrorCode(error instanceof ApiException ? error.code : "INTERNAL");
      setLoading(false);
    }
  };

  return { open, loading, errorCode };
}
