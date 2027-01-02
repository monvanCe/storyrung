import { useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { tError } from "@/core/localization";
import { ApiException, getMe } from "@/core/shared/api";
import { useSession } from "@/core/shared/session";
import { useToast } from "@/core/shared/ui";
import { useLevelStatus } from "@/shared/level-status";
import { REPLAY_DELAY_MS } from "../consts/level";
import { changeLevel, createQuiz, submitQuiz } from "../services/quiz-api";

interface QuizState {
  id: string;
  targetLevel: CefrLevel;
  items: QuizViewItem[];
  index: number;
}

// LevelUp akışı: öneri → quiz → geçti / geçemedi; öneri yokken elle seviye seçimi. Karar hep kullanıcıdadır:
// seviye yalnız quiz geçilince (suggested_up) ya da kullanıcı seçip onaylayınca (manual) değişir.
export function useLevelFlow() {
  const { status } = useLevelStatus();
  const { state: session, setMe } = useSession();
  const toast = useToast();
  const client = useQueryClient();
  const [step, setStep] = useState<LevelStep | null>(null);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pick, setPick] = useState<CefrLevel>(session.level);
  const [from, setFrom] = useState<CefrLevel>(session.level);
  const [fromFilled, setFromFilled] = useState(0);
  const [replaying, setReplaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const suggested = status?.suggestion === "up" && status.targetLevel !== null;
  const current: LevelStep = step ?? (suggested ? "suggest" : "neutral");
  const target = quiz?.targetLevel ?? status?.targetLevel ?? null;

  const fail = useCallback(
    (error: unknown) => {
      toast(tError(error instanceof ApiException ? error.code : "NETWORK"));
      setBusy(false);
    },
    [toast],
  );

  const refreshLevel = useCallback(async () => {
    setMe(await getMe());
    await Promise.all([client.invalidateQueries({ queryKey: ["level-status"] }), client.invalidateQueries({ queryKey: ["me"] }), client.invalidateQueries({ queryKey: ["recommendations"] })]);
  }, [client, setMe]);

  const startQuiz = useCallback(async () => {
    if (!status?.targetLevel) return;
    setBusy(true);
    try {
      const view = await createQuiz(status.targetLevel);
      setQuiz({ id: view.id, targetLevel: view.targetLevel, items: view.items.map((item) => ({ ...item, chosenIndex: null })), index: 0 });
      setFrom(session.level);
      setFromFilled(Math.min(5, status.booksEquivalent));
      setStep("quiz");
    } catch (error) {
      fail(error);
      return;
    }
    setBusy(false);
  }, [status, session.level, fail]);

  const choose = useCallback((optionIndex: number) => {
    setQuiz((previous) => {
      if (!previous) return previous;
      const items = previous.items.map((item, index) => (index === previous.index ? { ...item, chosenIndex: optionIndex } : item));
      return { ...previous, items };
    });
  }, []);

  const finish = useCallback(async () => {
    if (!quiz) return;
    if (quiz.index < quiz.items.length - 1) {
      setQuiz({ ...quiz, index: quiz.index + 1 });
      return;
    }
    setBusy(true);
    try {
      const answers = quiz.items.flatMap((item) => (item.chosenIndex === null ? [] : [{ lemmaId: item.lemmaId, chosenIndex: item.chosenIndex }]));
      const outcome = await submitQuiz(quiz.id, answers);
      if (outcome.passed) {
        await changeLevel({ to: quiz.targetLevel, reason: "suggested_up", quizAttemptId: quiz.id });
        await refreshLevel();
      }
      setResult(outcome);
      setStep(outcome.passed ? "passed" : "failed");
    } catch (error) {
      fail(error);
      return;
    }
    setBusy(false);
  }, [quiz, refreshLevel, fail]);

  // "Animasyonu tekrar oynat": önce başlangıç hali, 400 ms sonra geçti hali (fener A2'den B1'e çıkar).
  const replay = useCallback(() => {
    setReplaying(true);
    timer.current = setTimeout(() => setReplaying(false), REPLAY_DELAY_MS);
  }, []);

  const confirmPick = useCallback(async () => {
    if (pick === session.level) {
      router.navigate("/");
      return;
    }
    setBusy(true);
    try {
      await changeLevel({ to: pick, reason: "manual", quizAttemptId: null });
      await refreshLevel();
      router.navigate("/");
    } catch (error) {
      fail(error);
      return;
    }
    setBusy(false);
  }, [pick, session.level, refreshLevel, fail]);

  const openPicker = useCallback(() => {
    setPick(session.level);
    setPicking(true);
  }, [session.level]);

  return {
    step: current,
    status,
    quiz,
    result,
    target,
    from,
    fromFilled,
    busy,
    picking,
    pick,
    replaying,
    setPick,
    closePicker: () => setPicking(false),
    openPicker,
    confirmPick,
    startQuiz,
    choose,
    finish,
    replay,
  };
}
