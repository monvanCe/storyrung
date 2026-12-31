interface ApiExceptionInit {
  status: number;
  code: ApiErrorCode;
  message: string;
  details?: Record<string, unknown>;
  resetAt?: string;
  retryAfterSec?: number;
}

export class ApiException extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: Record<string, unknown>;
  readonly resetAt?: string;
  readonly retryAfterSec?: number;

  constructor(init: ApiExceptionInit) {
    super(init.message);
    this.name = "ApiException";
    this.status = init.status;
    this.code = init.code;
    this.details = init.details;
    this.resetAt = init.resetAt;
    this.retryAfterSec = init.retryAfterSec;
  }
}

const FALLBACK_CODES: Record<number, ApiError["code"]> = {
  400: "VALIDATION",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  426: "UPGRADE_REQUIRED",
  429: "RATE_LIMITED",
  503: "UNAVAILABLE",
};

export function parseApiError(
  status: number,
  body: unknown,
  retryAfterHeader: string | null,
): ApiException {
  const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : NaN;
  const retryAfterSec = Number.isFinite(retryAfter) ? retryAfter : undefined;
  const parsed = body as Partial<ApiError> | null;
  if (parsed && typeof parsed === "object" && typeof parsed.code === "string") {
    return new ApiException({
      status,
      code: parsed.code,
      message: parsed.message ?? parsed.code,
      details: parsed.details,
      resetAt: parsed.resetAt,
      retryAfterSec,
    });
  }
  const code = FALLBACK_CODES[status] ?? "INTERNAL";
  return new ApiException({ status, code, message: `HTTP ${status}`, retryAfterSec });
}
