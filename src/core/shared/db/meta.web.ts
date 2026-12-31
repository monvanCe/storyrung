export async function getMeta(key: LocalMeta["key"]): Promise<string | null> {
  return globalThis.localStorage?.getItem(`meta.${key}`) ?? null;
}

export async function setMeta(key: LocalMeta["key"], value: string): Promise<void> {
  globalThis.localStorage?.setItem(`meta.${key}`, value);
}
