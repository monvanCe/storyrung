import * as SecureStore from "expo-secure-store";

const KEY = "storyrung.auth-tokens";

let cache: AuthTokens | null | undefined;

export async function getTokens(): Promise<AuthTokens | null> {
  if (cache !== undefined) return cache;
  const raw = await SecureStore.getItemAsync(KEY);
  cache = raw ? (JSON.parse(raw) as AuthTokens) : null;
  return cache;
}

export async function setTokens(tokens: AuthTokens): Promise<void> {
  cache = tokens;
  await SecureStore.setItemAsync(KEY, JSON.stringify(tokens));
}

export async function clearTokens(): Promise<void> {
  cache = null;
  await SecureStore.deleteItemAsync(KEY);
}
