// Web demosunda SecureStore yoktur; mock oturum belirteçleri localStorage'da tutulur.
const KEY = "storyrung.auth-tokens";

let cache: AuthTokens | null | undefined;

export async function getTokens(): Promise<AuthTokens | null> {
  if (cache !== undefined) return cache;
  const raw = globalThis.localStorage?.getItem(KEY);
  cache = raw ? (JSON.parse(raw) as AuthTokens) : null;
  return cache;
}

export async function setTokens(tokens: AuthTokens): Promise<void> {
  cache = tokens;
  globalThis.localStorage?.setItem(KEY, JSON.stringify(tokens));
}

export async function clearTokens(): Promise<void> {
  cache = null;
  globalThis.localStorage?.removeItem(KEY);
}
