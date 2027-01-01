export const SELF_SELECT_LEVELS: CefrLevel[] = ["A1", "A2", "B1", "B2"];
export const PLACEMENT_LINES = 3;
// Liste bundan uzunsa dil seçiminde arama kutusu çıkar.
export const LANGUAGE_SEARCH_MIN = 8;
export const WELCOME_LADDER = ["M6 2v36M28 2v36M6 10h22M6 20h22M6 30h22"];
// "Şimdilik tahminimiz" kartındaki yaklaşık kelime sayıları (yalnızca gösterim; seviyeyi sunucu belirler).
export const LEVEL_WORD_ESTIMATE: Record<CefrLevel, number> = { A1: 500, A2: 1400, B1: 2700, B2: 4500 };
