import { mockState } from "./controls";

// Mock seviye quizi: soru bankası (hedef dilde cümle, ana dilde şıklar). Doğru cevap yalnız submit cevabında döner.
type Question = [lemmaId: string, prompt: string, options: [string, string, string, string], correct: number];

const BANK: Question[] = [
  ["u-reluctant", "She was reluctant to open the old door.", ["istekli", "isteksiz", "korkusuz", "yorgun"], 1],
  ["u-harbor", "The boats waited quietly in the harbor.", ["liman", "ambar", "körfez", "iskele"], 0],
  ["u-whisper", "He began to whisper so nobody would hear.", ["bağırmak", "fısıldamak", "şarkı söylemek", "öksürmek"], 1],
  ["u-stuck", "The window was stuck and would not open.", ["kırık", "sıkışmış", "açık", "kirli"], 1],
  ["u-narrow", "They walked along a narrow path.", ["geniş", "uzun", "dar", "dik"], 2],
  ["u-bridge", "The old bridge shook in the wind.", ["köprü", "kule", "duvar", "kapı"], 0],
  ["u-shadow", "A long shadow fell across the floor.", ["ışık", "gölge", "çizgi", "toz"], 1],
  ["u-rope", "He tied the boat with a strong rope.", ["zincir", "çivi", "halat", "tahta"], 2],
  ["u-echo", "Her voice made an echo in the cave.", ["yankı", "titreşim", "gölge", "ses"], 0],
  ["u-weary", "The weary sailor slept all afternoon.", ["neşeli", "yorgun", "yaşlı", "cesur"], 1],
];

const QUIZ_SIZE = 8;

export function createQuiz(targetLevel: CefrLevel): QuizView {
  const id = `mock-quiz-${Date.now()}`;
  const questions = BANK.slice(0, QUIZ_SIZE);
  mockState.quizzes.set(id, { questions, submitted: false });
  return {
    id,
    targetLevel,
    items: questions.map(([lemmaId, prompt, options]) => ({ lemmaId, prompt, options: [...options] })),
  };
}

// 409: zaten gönderilmiş. Mock eşiği 8 sorudan 7 doğru (gerçek eşik backend'de).
export function submitQuiz(id: string, request: Partial<QuizSubmitRequest> | null): QuizResult | "NOT_FOUND" | "CONFLICT" | "VALIDATION" {
  const quiz = mockState.quizzes.get(id);
  if (!quiz) return "NOT_FOUND";
  if (quiz.submitted) return "CONFLICT";
  if (!request?.answers) return "VALIDATION";
  quiz.submitted = true;
  const correct = quiz.questions.map(([lemmaId, , , answerIndex]) => ({ lemmaId, answerIndex }));
  const score = request.answers.filter((answer) => correct.some((item) => item.lemmaId === answer.lemmaId && item.answerIndex === answer.chosenIndex)).length;
  return { score, total: quiz.questions.length, passed: score >= 7, correct };
}

export function changeLevel(request: Partial<LevelChangeRequest> | null): LevelChangeResult | null {
  const profile = mockState.profile;
  if (!profile || !request?.to || !request.reason) return null;
  const now = new Date().toISOString();
  const updated: UserProfile = {
    ...profile,
    level: request.to,
    levelsByLanguage: { ...profile.levelsByLanguage, [profile.targetLanguage]: request.to },
    updatedAt: now,
  };
  mockState.profile = updated;
  mockState.levelSuggestion = "none";
  return {
    profile: updated,
    entry: { id: `mock-level-${Date.now()}`, language: profile.targetLanguage, from: profile.level, to: request.to, reason: request.reason, quizAttemptId: request.quizAttemptId ?? null, createdAt: now },
  };
}
