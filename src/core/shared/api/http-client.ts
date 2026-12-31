import { ApiException, parseApiError } from "./api-exception";
import { API_BASE_URL, API_MODE } from "./env";
import { mockFetch } from "./mock";
import { getRequestContext } from "./request-context";
import { clearTokens, getTokens, setTokens } from "./token-store";

const DEFAULT_TIMEOUT_MS = 15000;

const transport: (url: string, init: RequestInit) => Promise<Response> =
  API_MODE === "mock" ? mockFetch : fetch;

const expiredListeners = new Set<() => void>();

export function onSessionExpired(listener: () => void): () => void {
  expiredListeners.add(listener);
  return () => expiredListeners.delete(listener);
}

function buildUrl(path: string, query?: HttpRequestOptions["query"]): string {
  const pairs = Object.entries(query ?? {})
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  const suffix = pairs.length > 0 ? `?${pairs.join("&")}` : "";
  return `${API_BASE_URL}/v1${path}${suffix}`;
}

async function attempt(
  method: HttpMethod,
  path: string,
  options: HttpRequestOptions,
  auth: boolean,
): Promise<Response> {
  const context = getRequestContext();
  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Device-Id": context.deviceId,
    "X-App-Version": context.appVersion,
    "Accept-Language": context.language,
  };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.ifNoneMatch) headers["If-None-Match"] = options.ifNoneMatch;
  if (auth) {
    const tokens = await getTokens();
    if (tokens) headers.Authorization = `Bearer ${tokens.accessToken}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    return await transport(buildUrl(path, options.query), {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiException({ status: 0, code: "NETWORK", message: "Network request failed" });
  } finally {
    clearTimeout(timer);
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function parse<T>(response: Response): Promise<HttpResponse<T>> {
  const etag = response.headers.get("ETag");
  if (response.status === 304 || response.status === 204) {
    return { status: response.status, data: null, etag };
  }
  const body = await readBody(response);
  if (!response.ok) {
    throw parseApiError(response.status, body, response.headers.get("Retry-After"));
  }
  return { status: response.status, data: body as T, etag };
}

let refreshing: Promise<boolean> | null = null;

async function refreshTokens(): Promise<boolean> {
  const tokens = await getTokens();
  if (!tokens) return false;
  try {
    const response = await attempt(
      "POST",
      "/auth/refresh",
      { body: { refreshToken: tokens.refreshToken } },
      false,
    );
    const { data } = await parse<AuthSession>(response);
    if (!data) throw new Error("empty refresh response");
    await setTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresAt: data.expiresAt,
    });
    return true;
  } catch (error) {
    if (error instanceof ApiException && error.code === "NETWORK") throw error;
    await clearTokens();
    expiredListeners.forEach((listener) => listener());
    return false;
  }
}

function refreshOnce(): Promise<boolean> {
  refreshing ??= refreshTokens().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

export async function send<T>(
  method: HttpMethod,
  path: string,
  options: HttpRequestOptions = {},
): Promise<HttpResponse<T>> {
  const auth = options.auth ?? true;
  const first = await attempt(method, path, options, auth);
  if (first.status === 401 && auth && (await refreshOnce())) {
    return parse<T>(await attempt(method, path, options, auth));
  }
  return parse<T>(first);
}

async function sendForData<T>(
  method: HttpMethod,
  path: string,
  options?: HttpRequestOptions,
): Promise<T> {
  const { data } = await send<T>(method, path, options);
  return data as T;
}

export const http = {
  get: <T>(path: string, options?: HttpRequestOptions) => sendForData<T>("GET", path, options),
  post: <T>(path: string, options?: HttpRequestOptions) => sendForData<T>("POST", path, options),
  put: <T>(path: string, options?: HttpRequestOptions) => sendForData<T>("PUT", path, options),
  patch: <T>(path: string, options?: HttpRequestOptions) => sendForData<T>("PATCH", path, options),
  delete: <T>(path: string, options?: HttpRequestOptions) => sendForData<T>("DELETE", path, options),
};
