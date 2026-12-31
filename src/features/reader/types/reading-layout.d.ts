// Okunan dilin yazı sistemine ve yönüne göre okuyucu düzeni.
interface ReadingLayout {
  direction: "ltr" | "rtl";
  useSystemFont: boolean; // true ise Literata/Inter yerine sistem yazı tipi, yazı tipi seçeneği gizlenir
}
