// Mock kelime haritası: GET /me/words ve GET /words/:id bu tablodan beslenir (WordMap panosundaki örnek kelimeler başta).
type Row = [text: string, pos: string, gloss: string, encounters: number];

const fresh: Row[] = [
  ["give up", "kalıp fiil · 2 kelime", "vazgeçmek", 2],
  ["flicker", "fiil · geçmiş: flickered", "titrek titrek yanmak", 1],
  ["shore", "isim", "kıyı", 1],
  ["drift", "fiil", "sürüklenmek", 3],
  ["tide", "isim", "gelgit", 1],
  ["cliff", "isim", "uçurum", 2],
  ["mist", "isim", "sis", 1],
  ["anchor", "isim", "çapa", 2],
];

const learning: Row[] = [
  ["reluctant", "sıfat", "isteksiz", 2],
  ["harbor", "isim", "liman", 4],
  ["whisper", "fiil", "fısıldamak", 3],
  ["stuck", "sıfat", "sıkışmış", 1],
  ["journey", "isim", "yolculuk", 3],
  ["narrow", "sıfat", "dar", 2],
  ["gentle", "sıfat", "nazik, hafif", 1],
  ["bridge", "isim", "köprü", 4],
  ["shadow", "isim", "gölge", 2],
  ["damp", "sıfat", "nemli", 1],
  ["rumor", "isim", "söylenti", 1],
  ["stumble", "fiil", "tökezlemek", 2],
  ["glance", "fiil", "göz atmak", 3],
  ["hollow", "sıfat", "boş, oyuk", 1],
  ["cargo", "isim", "yük", 2],
  ["fade", "fiil", "solmak", 3],
  ["sturdy", "sıfat", "sağlam", 1],
  ["mutter", "fiil", "mırıldanmak", 2],
  ["beacon", "isim", "işaret ateşi", 3],
  ["rust", "isim", "pas", 1],
  ["crumble", "fiil", "ufalanmak", 1],
  ["plank", "isim", "tahta", 2],
  ["rope", "isim", "halat", 4],
  ["sail", "isim", "yelken", 3],
  ["wander", "fiil", "dolaşmak", 2],
  ["echo", "isim", "yankı", 1],
  ["trail", "isim", "iz, patika", 2],
  ["chill", "isim", "ürperti", 1],
  ["scatter", "fiil", "saçılmak", 2],
  ["weary", "sıfat", "yorgun", 1],
  ["ridge", "isim", "sırt", 3],
  ["plunge", "fiil", "dalmak", 1],
];

const known: Row[] = [
  ["lantern", "isim", "fener, lamba", 5],
  ["boat", "isim", "tekne", 5],
  ["climb", "fiil", "tırmanmak", 5],
  ["wind", "isim", "rüzgar", 5],
  ["stairs", "isim", "merdiven", 5],
  ["night", "isim", "gece", 5],
  ["morning", "isim", "sabah", 5],
  ["cold", "sıfat", "soğuk", 5],
  ["dark", "sıfat", "karanlık", 5],
  ["light", "isim", "ışık", 5],
  ["home", "isim", "ev", 5],
  ["door", "isim", "kapı", 5],
  ["key", "isim", "anahtar", 5],
  ["hill", "isim", "tepe", 5],
  ["sea", "isim", "deniz", 5],
  ["storm", "isim", "fırtına", 5],
  ["window", "isim", "pencere", 5],
  ["quiet", "sıfat", "sessiz", 5],
  ["small", "sıfat", "küçük", 5],
  ["old", "sıfat", "eski", 5],
];

const SPECIAL_IDS: Record<string, string> = { flicker: "u-flickered" };

export interface VocabularyEntry {
  unitId: string;
  unitType: UnitType;
  text: string;
  pos: string;
  baseGloss: string;
  status: WordStatus;
  encounters: number;
  forms: string[];
}

const FORMS: Record<string, string[]> = { flicker: ["flickers", "flickered", "flickering"] };

function entriesOf(rows: Row[], status: WordStatus): VocabularyEntry[] {
  return rows.map(([text, pos, baseGloss, encounters]) => ({
    unitId: SPECIAL_IDS[text] ?? `u-${text.replace(/\s+/g, "-")}`,
    unitType: text.includes(" ") ? "phrase" : "lemma",
    text,
    pos,
    baseGloss,
    status,
    encounters,
    forms: FORMS[text] ?? [],
  }));
}

export const vocabulary: VocabularyEntry[] = [...entriesOf(fresh, "new"), ...entriesOf(learning, "learning"), ...entriesOf(known, "known")];
