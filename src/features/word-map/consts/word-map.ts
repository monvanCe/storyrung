// Yıldız haritası alanı ve etiket yerleri (WordMap panosu). Yıldız yerleşimi tohum 7'li LCG ile üretilir.
export const SKY_WIDTH = 340;
export const SKY_HEIGHT = 210;
export const SKY_SEED = 7;
export const SKY_STARS = 46;
export const SKY_LABEL_SLOTS = [
  { left: 34, top: 46, size: 14, bright: true },
  { left: 196, top: 92, size: 14, bright: true },
  { left: 116, top: 160, size: 13, bright: false },
  { left: 262, top: 186, size: 13, bright: false },
] as const;
export const WORD_PAGE_SIZE = 20;
