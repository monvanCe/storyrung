export const LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];
// Merdiven çiziminde basamakların üst konumları (yukarıdan aşağı B2, B1, A2, A1) ve fenerin basamağa uzaklığı.
export const RUNG_TOP: Record<CefrLevel, number> = { B2: 32, B1: 92, A2: 152, A1: 212 };
export const LANTERN_OFFSET = 34;
export const LADDER_ORDER: CefrLevel[] = ["B2", "B1", "A2", "A1"];
export const QUIZ_SIZE_HINT = 8; // plan: quiz 8–10 madde; düğme yazısı için
export const RECHECK_BOOKS = 2; // "2 kitap sonra yeniden bakarız"
export const REPLAY_DELAY_MS = 400;
export const LANTERN_PATHS = { hook: "M10 2h8M14 2v4", body: "M7 8h14l2 4v14l-2 4H7l-2-4V12z" };

export type DownChoice = "down" | "easier" | "stay";
export const DOWN_CHOICES: DownChoice[] = ["down", "easier", "stay"];
// LevelDown panosunda sheet'in arkasındaki soluk okuma sayfası (tasarımdaki örnek metin; vurgulu kelimeler ayrı).
export const DOWN_BACKDROP = [
  { text: "The ", hl: false },
  { text: "archipelago", hl: true },
  { text: " lay ", hl: false },
  { text: "shrouded", hl: true },
  { text: " in mist, and the ", hl: false },
  { text: "helmsman", hl: true },
  { text: " could barely ", hl: false },
  { text: "discern", hl: true },
  { text: " the ", hl: false },
  { text: "treacherous", hl: true },
  { text: " reef that had ", hl: false },
  { text: "claimed", hl: true },
  { text: " so many vessels.", hl: false },
];
