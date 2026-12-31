import { getLocales } from "expo-localization";
import Storage from "expo-sqlite/kv-store";
import { useSyncExternalStore } from "react";
import en from "./en.json";
import tr from "./tr.json";

export const LANGUAGE = { TR: "tr", EN: "en" } as const;

const STORAGE_KEY = "uiLanguage";
const dictionaries: Record<string, Record<TranslationKey, string>> = { tr, en };

type TranslationKey = keyof typeof tr;

const listeners = new Set<() => void>();

function isSupported(code: string | null | undefined): code is LanguageCode {
  return code === LANGUAGE.TR || code === LANGUAGE.EN;
}

function detectInitialLanguage(): LanguageCode {
  const saved = Storage.getItemSync(STORAGE_KEY);
  if (isSupported(saved)) return saved;
  return getLocales()[0]?.languageCode === LANGUAGE.TR ? LANGUAGE.TR : LANGUAGE.EN;
}

let current: LanguageCode = detectInitialLanguage();

export function getUiLanguage(): LanguageCode {
  return current;
}

export function setUiLanguage(code: LanguageCode): void {
  if (!isSupported(code) || code === current) return;
  current = code;
  Storage.setItemSync(STORAGE_KEY, code);
  listeners.forEach((listener) => listener());
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const text = dictionaries[current][key] ?? key;
  if (!params) return text;
  return Object.entries(params).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    text,
  );
}

export function tError(code: ApiErrorCode): string {
  return t(`error.${code}`);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Dil değişince bileşeni yeniden çizer; ekranlar t'yi bu hook ile alır.
export function useTranslation(): { t: typeof t; language: LanguageCode } {
  const language = useSyncExternalStore(subscribe, getUiLanguage);
  return { t, language };
}
