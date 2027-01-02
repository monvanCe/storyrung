export const fonts = {
  display: "Fraunces_600SemiBold",
  displayMedium: "Fraunces_500Medium",
  reading: "Literata_400Regular",
  readingMedium: "Literata_500Medium",
  readingItalic: "Literata_400Regular_Italic",
  ui: "Inter_400Regular",
  uiMedium: "Inter_500Medium",
  uiSemiBold: "Inter_600SemiBold",
} as const;

export const fontSizes = {
  caption: 12,
  label: 13,
  body: 14,
  bodyLarge: 16,
  title: 17,
  heading: 22,
  display: 34,
  headword: 26,
  micro: 11,
} as const;

export const lineHeights = {
  tight: 1,
  snug: 1.25,
  normal: 1.4,
} as const;

export const letterSpacings = {
  none: 0,
  label: 1.4,
} as const;
