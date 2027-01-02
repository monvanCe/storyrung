import { colors } from "./colors";

// Panoların ekran zeminleri (CSS gradyanları aynen).
export const backgrounds = {
  main: `radial-gradient(120% 60% at 15% 0%, ${colors.backgroundGlow} 0%, ${colors.background} 60%)`,
  languageSelect: `radial-gradient(90% 40% at 50% 0%, ${colors.backgroundGlow}, ${colors.background} 65%)`,
  readerFirstStory: `radial-gradient(90% 45% at 50% 0%, ${colors.readerGlow} 0%, ${colors.background} 70%)`,
  chapterEnd: `radial-gradient(100% 40% at 50% 0%, ${colors.bookDoneGlow}, ${colors.background} 65%)`,
  bookDone: `radial-gradient(80% 50% at 50% 35%, ${colors.bookDoneTop} 0%, ${colors.notice} 50%, ${colors.nav} 100%)`,
  skyCard: `radial-gradient(80% 70% at 50% 40%, ${colors.skyGlow}, ${colors.skyFloor})`,
  wordDetail: `radial-gradient(90% 40% at 50% 8%, ${colors.bookDoneGlow}, ${colors.background} 65%)`,
  levelUp: `radial-gradient(90% 40% at 50% 10%, ${colors.backgroundGlow}, ${colors.background} 70%)`,
  bookDoneFirstRung: `radial-gradient(80% 50% at 50% 38%, ${colors.bookDoneGlow} 0%, ${colors.notice} 55%, ${colors.nav} 100%)`,
} as const;

export const screenBackgrounds = {
  categoryCard: "radial-gradient(90% 120% at 85% 0%, #2E3552, #141D33 70%)",
  seriesHero: "radial-gradient(70% 80% at 50% 30%, #2E3552 0%, #141D33 60%, #0E1526 100%)",
} as const;
