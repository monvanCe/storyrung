// Web demosunda SQLite yok; küçük ayarlar tarayıcının localStorage'ında durur.
export function readSetting(key: string): string | null {
  return globalThis.localStorage?.getItem(key) ?? null;
}

export function writeSetting(key: string, value: string): void {
  globalThis.localStorage?.setItem(key, value);
}
