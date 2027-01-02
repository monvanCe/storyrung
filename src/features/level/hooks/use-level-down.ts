import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import { tError } from "@/core/localization";
import { ApiException, getMe } from "@/core/shared/api";
import { setStoryEasier } from "@/core/shared/db";
import { isPremium, useSession } from "@/core/shared/session";
import { useToast } from "@/core/shared/ui";
import { useStory } from "@/shared/chapter-download";
import { useLevelStatus } from "@/shared/level-status";
import type { DownChoice } from "../consts/level";
import { changeLevel } from "../services/quiz-api";

// LevelDown: üç seçenek (alt seviyeye dön, yalnız bu hikayeyi kolaylaştır, seviyede kal). "Tamam" seçimi uygular ve Main'e döner.
export function useLevelDown(storyId: string | undefined) {
  const { status } = useLevelStatus();
  const { state: session, quota, setMe } = useSession();
  const toast = useToast();
  const client = useQueryClient();
  const story = useStory(storyId ?? "").state;
  const [choice, setChoice] = useState<DownChoice>("down");
  const [busy, setBusy] = useState(false);
  const personal = !!storyId && story.status === "ready" && story.data.story.owner === "personal";
  const lower = status?.targetLevel ?? session.level;

  const confirm = useCallback(async () => {
    setBusy(true);
    try {
      if (choice === "down") {
        await changeLevel({ to: lower, reason: "suggested_down", quizAttemptId: null });
        setMe(await getMe());
        await Promise.all([client.invalidateQueries({ queryKey: ["level-status"] }), client.invalidateQueries({ queryKey: ["recommendations"] })]);
      } else if (choice === "easier" && storyId) {
        // Free kullanıcıda kişisel hikaye için seçenek Paywall'u açar (tetikleyici: easier).
        if (personal && !isPremium(session.plan)) {
          setBusy(false);
          router.push("/paywall");
          return;
        }
        setStoryEasier(storyId, true);
      }
      router.navigate("/");
    } catch (error) {
      toast(tError(error instanceof ApiException ? error.code : "NETWORK"));
      setBusy(false);
    }
  }, [choice, lower, storyId, personal, session.plan, client, setMe, toast]);

  return { status, choice, setChoice, confirm, busy, personal, hasStory: !!storyId, lower, easierLeft: quota?.easierRewritesLeft ?? 0, level: session.level };
}
