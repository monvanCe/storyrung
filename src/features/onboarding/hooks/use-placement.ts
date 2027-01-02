import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { tError } from "@/core/localization";
import { ApiException, getMe } from "@/core/shared/api";
import { setMeta } from "@/core/shared/db";
import { useSession } from "@/core/shared/session";
import { useToast } from "@/core/shared/ui";
import { saveKnownLevels } from "../services/known-levels";
import { getFirstStory, getPlacement, submitPlacement } from "../services/placement-api";
import { guessLevel } from "../utils/level-guess";

// Seviye belirleme: satır satır ilerler, dokunulan kelimeleri toplar, sonucu profile yazdırıp ilk hikayeyi açar.
export function usePlacement() {
  const { setMe, setOnboardingDone } = useSession();
  const toast = useToast();
  const query = useQuery({ queryKey: ["placement"], queryFn: getPlacement, staleTime: Infinity });
  const sentences = useMemo(() => query.data ?? [], [query.data]);
  const [lineIndex, setLineIndex] = useState(0);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  const toggle = useCallback((lemmaId: string) => {
    setTapped((previous) => {
      const next = new Set(previous);
      if (!next.delete(lemmaId)) next.add(lemmaId);
      return next;
    });
  }, []);

  const finish = useCallback(
    async (selfSelectedLevel: CefrLevel | null) => {
      setBusy(true);
      try {
        const items = sentences.flatMap((sentence) => sentence.items);
        await submitPlacement({
          shownLemmaIds: selfSelectedLevel ? [] : items.map((item) => item.lemmaId),
          tappedLemmaIds: selfSelectedLevel ? [] : [...tapped],
          selfSelectedLevel,
        });
        const [me, first] = await Promise.all([getMe(), getFirstStory()]);
        await setMeta("onboardingDone", "1");
        await saveKnownLevels(me.profile.levelsByLanguage);
        setMe(me);
        setOnboardingDone(true);
        router.replace({ pathname: "/first-story", params: { chapterId: first.chapterId } });
      } catch (error) {
        toast(tError(error instanceof ApiException ? error.code : "NETWORK"));
        setBusy(false);
      }
    },
    [sentences, tapped, setMe, setOnboardingDone, toast],
  );

  const guess = useMemo(
    () => guessLevel(sentences.slice(0, lineIndex + 1), tapped),
    [sentences, lineIndex, tapped],
  );

  const next = useCallback(() => {
    if (lineIndex < sentences.length - 1) setLineIndex(lineIndex + 1);
    else finish(null);
  }, [lineIndex, sentences.length, finish]);

  return {
    loading: query.isLoading,
    failed: query.isError,
    retry: query.refetch,
    sentences,
    lineIndex,
    tapped,
    guess,
    toggle,
    next,
    finish,
    busy,
  };
}
