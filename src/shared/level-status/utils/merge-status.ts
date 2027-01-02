interface LocalFigures {
  level: CefrLevel;
  language: LanguageCode;
  books: BookProgress[];
  chapters: LocalChapterProgress[];
}

const RECENT_CHAPTERS = 2;

// Çevrimdışıyken yerel kayıtlardan durum: kitap eşdeğeri `countsForLevel` olan kitap sayısıdır; öneri yönü sunucuya aittir, yerelde "none".
export function localStatus(figures: LocalFigures): LevelStatusView {
  const finished = figures.chapters
    .filter((chapter) => chapter.finishedAt)
    .sort((a, b) => (b.finishedAt ?? "").localeCompare(a.finishedAt ?? ""))
    .slice(0, RECENT_CHAPTERS);
  const taps = finished.reduce((sum, chapter) => sum + chapter.tapCount, 0);
  const newTaps = finished.reduce((sum, chapter) => sum + chapter.newWordTapCount, 0);
  return {
    level: figures.level,
    language: figures.language,
    booksEquivalent: figures.books.filter((book) => book.countsForLevel).length,
    newWordTapRate: taps > 0 ? newTaps / taps : 0,
    suggestion: "none",
    targetLevel: null,
    recentNewWordTaps: newTaps,
    fromServer: false,
  };
}

// Sunucu cevabı varsa sunucu değerleri geçerlidir; yerel dokunma sayısı her zaman yerelden gelir.
export function mergeStatus(server: LevelStatus | undefined, local: LevelStatusView): LevelStatusView {
  return server ? { ...server, recentNewWordTaps: local.recentNewWordTaps, fromServer: true } : local;
}
