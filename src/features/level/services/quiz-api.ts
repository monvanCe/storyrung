import { http } from "@/core/shared/api";

export function createQuiz(targetLevel: CefrLevel): Promise<QuizView> {
  return http.post<QuizView>("/level/quiz", { body: { targetLevel } satisfies QuizRequest });
}

export function submitQuiz(quizId: string, answers: QuizSubmitRequest["answers"]): Promise<QuizResult> {
  return http.post<QuizResult>(`/level/quiz/${quizId}/submit`, { body: { answers } satisfies QuizSubmitRequest });
}

export function changeLevel(request: LevelChangeRequest): Promise<LevelChangeResult> {
  return http.post<LevelChangeResult>("/level/change", { body: request });
}
