export const FONT_SIZE_MIN = 15;
export const FONT_SIZE_MAX = 25;
export const DEFAULT_FONT_SIZE = 19;

export const READING_FONTS = { literata: "reading", inter: "ui" } as const;

export const LINE_HEIGHTS = { compact: 1.5, normal: 1.7, airy: 1.95 } as const;

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  readingFont: "literata",
  fontSize: DEFAULT_FONT_SIZE,
  lineHeight: "normal",
  lamp: 80,
  showNewWordUnderline: true,
};

export const SETTINGS_STORAGE_KEY = "readerSettings";

// Ayar ekranının önizleme metni içeriktir, arayüz metni değil; yeni kelimeler işaretlidir.
export const PREVIEW_TEXT = [
  "Mira climbed the stairs of the old lighthouse. The lantern at the top was dark, and the wind was cold. Her grandfather looked for the lost boat all night, and the light ",
  { word: "flickered" },
  " on the ",
  { word: "shore" },
  ".",
] as const;

export const DOWNLOAD_ICON = ["M12 4v11M7 10l5 5 5-5M5 20h14"];
export const BACK_ICON = ["M15 5l-7 7 7 7"];
export const CLOSE_ICON = ["M6 6l12 12M18 6L6 18"];
export const READ_HINT_LONG_PRESS_MS = 550;
