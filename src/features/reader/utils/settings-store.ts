import { readSetting, writeSetting } from "@/core/shared/db";
import {
  DEFAULT_READER_SETTINGS,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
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
      fontScale: Math.min(
        FONT_SCALE_MAX,
        Math.max(FONT_SCALE_MIN, saved.fontScale ?? 1),
      ),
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
