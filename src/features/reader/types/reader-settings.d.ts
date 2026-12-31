interface ReaderSettings {
  readingFont: "literata" | "inter"; // okuma metni yazı tipi
  fontScale: number;            // 0.85–1.4
  lineHeight: "compact" | "normal" | "airy";
  lampWarmth: number;           // 0, 0.5 ya da 1: "Lamba ışığı" (kapalı, hafif, sıcak)
  showNewWordUnderline: boolean;
}
