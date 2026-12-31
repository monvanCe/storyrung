interface UserWord {
  language: LanguageCode;                 // kelimenin dili (hedef dil); her hedef dilin ayrı kelime haritası var
  unitId: string;
  unitType: UnitType;
  text: string;
  status: WordStatus;
  encounters: number;                     // dokunulmadan görülme sayısı; 5 olunca known
  taps: number;
  manuallySet: boolean;                   // "Biliyorum" / "Öğreniyorum" ile seçildi mi
  firstSeenAt: string;
  lastSeenAt: string;
  updatedAt: string;
}

interface ChapterProgress {
  chapterId: string;
  startedAt: string;
  finishedAt: string | null;
  lastSentenceId: string | null;
  tapCount: number;
  newWordTapCount: number;
  questionsCorrect: number | null;
  questionsTotal: number | null;
  updatedAt: string;
}

interface BookProgress {
  storyId: string;
  chaptersFinished: number;
  finishedAt: string | null;
  countsForLevel: boolean;
  updatedAt: string;
}
