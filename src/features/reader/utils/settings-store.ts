import { readSetting, writeSetting } from "@/core/shared/db";
import {
  DEFAULT_READER_SETTINGS,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  SETTINGS_STORAGE_KEY,
} from "../consts/reader-defaults";

const listeners = new Set<() => void>();

function load(): ReaderSettings {
  const raw = readSetting(SETTINGS_STORAGE_KEY);
  if (!raw) return DEFAULT_READER_SETTINGS;
  try {
    const saved = JSON.parse(raw) as Partial<ReaderSettings>;
    return {
      ...DEFAULT_READER_SETTINGS,
      ...saved,
      fontSize: Math.min(FONT_SIZE_MAX, Math.max(FONT_SIZE_MIN, saved.fontSize ?? DEFAULT_READER_SETTINGS.fontSize)),
      lamp: Math.min(100, Math.max(0, saved.lamp ?? DEFAULT_READER_SETTINGS.lamp)),
    };
  } catch {
    return DEFAULT_READER_SETTINGS;
  }
}

let current = load();

export function getReaderSettings(): ReaderSettings {
  return current;
}

export function updateReaderSettings(patch: Partial<ReaderSettings>): void {
  current = { ...current, ...patch };
  writeSetting(SETTINGS_STORAGE_KEY, JSON.stringify(current));
  listeners.forEach((listener) => listener());
}

export function subscribeReaderSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
