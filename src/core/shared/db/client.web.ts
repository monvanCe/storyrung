// Web demosunda SQLite çalışmaz (Pages'te COOP/COEP başlığı konamaz); veri katmanı
// yalnızca native'de vardır. M3'ten sonra okuyucu web'de çalışacaksa burada ayrı bir çözüm gerekir.
export const db = undefined as never;

export function runMigrations(): void {}
