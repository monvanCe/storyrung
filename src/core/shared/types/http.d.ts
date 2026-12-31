type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface HttpRequestOptions {
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  auth?: boolean;                        // varsayılan true
  ifNoneMatch?: string;
  timeoutMs?: number;
}

interface HttpResponse<T> {
  status: number;
  data: T | null;                        // 304 ve 204'te null
  etag: string | null;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

type ApiMode = "mock" | "live";

type ApiErrorCode = ApiError["code"] | "NETWORK";
