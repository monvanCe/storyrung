import Storage from "expo-sqlite/kv-store";

export function readSetting(key: string): string | null {
  return Storage.getItemSync(key);
}

export function writeSetting(key: string, value: string): void {
  Storage.setItemSync(key, value);
}
