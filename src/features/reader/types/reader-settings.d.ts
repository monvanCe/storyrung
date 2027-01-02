interface ReaderSettings {
  readingFont: "literata" | "inter"; // okuma metni yazı tipi
  fontSize: number; // 15–25 px
  lineHeight: "compact" | "normal" | "airy"; // 1.5 / 1.7 / 1.95
  lamp: number; // 0–100: "Lamba ışığı"
  showNewWordUnderline: boolean;
}
