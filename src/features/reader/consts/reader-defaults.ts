export const BASE_FONT_SIZE = 19;
export const FONT_SCALE_MIN = 0.85;
export const FONT_SCALE_MAX = 1.4;
export const FONT_SCALE_STEP = 0.05;

export const READING_FONTS = { literata: "reading", inter: "ui" } as const;

export const LINE_HEIGHTS = { compact: 1.5, normal: 1.7, airy: 1.95 } as const;

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  readingFont: "literata",
  fontScale: 1,
  lineHeight: "normal",
  lampWarmth: 1,
  showNewWordUnderline: true,
};

export const SETTINGS_STORAGE_KEY = "readerSettings";

// Ayar ekranının önizleme metni içeriktir, arayüz metni değil.
export const PREVIEW_TEXT =
  "Mira climbed the stairs of the old lighthouse. The lantern at the top was dark, and the wind was cold. Her grandfather looked for the lost boat all night.";
