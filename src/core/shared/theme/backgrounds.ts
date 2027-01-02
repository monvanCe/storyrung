import { colors } from "./colors";

// Panoların ekran zeminleri (CSS gradyanları aynen).
export const backgrounds = {
  main: `radial-gradient(120% 60% at 15% 0%, ${colors.backgroundGlow} 0%, ${colors.background} 60%)`,
  languageSelect: `radial-gradient(90% 40% at 50% 0%, ${colors.backgroundGlow}, ${colors.background} 65%)`,
  readerFirstStory: `radial-gradient(90% 45% at 50% 0%, ${colors.readerGlow} 0%, ${colors.background} 70%)`,
  bookDoneFirstRung: `radial-gradient(80% 50% at 50% 38%, ${colors.bookDoneGlow} 0%, ${colors.notice} 55%, ${colors.nav} 100%)`,
} as const;
