interface QuizViewItem {
  lemmaId: string;
  prompt: string;
  options: string[];
  chosenIndex: number | null;
}

// LevelUp akışının adımları: öneri, öneri yok, quiz, geçti, geçemedi.
type LevelStep = "suggest" | "neutral" | "quiz" | "passed" | "failed";
