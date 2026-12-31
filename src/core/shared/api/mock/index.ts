import { mockState } from "./controls";
import {
  buildEasierChapter,
  buildLongChapter,
  buildShortChapter,
  buildStoryDetail,
  MOCK_CHAPTER_LONG_ID,
  MOCK_CHAPTER_SHORT_ID,
  MOCK_STORY_ID,
} from "./story-lantern";
import {
  buildMe,
  buildProfile,
  configFixture,
  languagesMultiFixture,
  languagesSingleFixture,
} from "./fixtures";

const ACCESS_LIFETIME_MS = 15 * 60 * 1000;

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function error(status: number, code: ApiError["code"], extra: Partial<ApiError> = {}): Response {
  return json(status, { code, message: `mock ${code}`, ...extra } satisfies ApiError);
}

function issueSession(profile: UserProfile): AuthSession {
  mockState.tokenCounter += 1;
  const accessToken = `mock-access-${mockState.tokenCounter}`;
  const refreshToken = `mock-refresh-${mockState.tokenCounter}`;
  mockState.accessTokens.add(accessToken);
  mockState.refreshTokens.add(refreshToken);
  return {
    accessToken,
    refreshToken,
    expiresAt: new Date(Date.now() + ACCESS_LIFETIME_MS).toISOString(),
    user: { id: profile.id, isAnonymous: profile.isAnonymous, linkedProviders: [] },
  };
}

function hasValidAccess(headers: Record<string, string>): boolean {
  const header = headers.Authorization ?? "";
  return header.startsWith("Bearer ") && mockState.accessTokens.has(header.slice(7));
}

function route(method: string, path: string, headers: Record<string, string>, body: unknown): Response {
  const key = `${method} ${path}`;
  switch (key) {
    case "GET /config":
      return json(200, configFixture);
    case "GET /languages":
      return json(
        200,
        mockState.languagesVariant === "multi" ? languagesMultiFixture : languagesSingleFixture,
      );
    case "POST /auth/guest": {
      const request = body as Partial<LanguageSelection & { uiLanguage: LanguageCode }> | null;
      if (!request?.nativeLanguage || !request.targetLanguage || !request.uiLanguage) {
        return error(400, "VALIDATION");
      }
      mockState.profile = buildProfile({
        nativeLanguage: request.nativeLanguage,
        targetLanguage: request.targetLanguage,
        uiLanguage: request.uiLanguage,
      });
      return json(201, issueSession(mockState.profile));
    }
    case "POST /auth/refresh": {
      const { refreshToken } = (body ?? {}) as { refreshToken?: string };
      if (!refreshToken || !mockState.refreshTokens.has(refreshToken) || !mockState.profile) {
        return error(401, "UNAUTHORIZED");
      }
      mockState.refreshTokens.delete(refreshToken);
      return json(200, issueSession(mockState.profile));
    }
    case "GET /me":
      if (!hasValidAccess(headers) || !mockState.profile) return error(401, "UNAUTHORIZED");
      return json(200, buildMe(mockState.profile));
    default:
      return routeContent(method, path, headers, body);
  }
}

function routeContent(
  method: string,
  path: string,
  headers: Record<string, string>,
  body: unknown,
): Response {
  if (!hasValidAccess(headers) || !mockState.profile) return error(401, "UNAUTHORIZED");

  if (method === "POST" && path === "/reports") {
    const report = body as Partial<ReportRequest> | null;
    const reasons = ["inappropriate", "wrong_meaning", "too_hard", "other"];
    if (!report?.chapterId || !report.reason || !reasons.includes(report.reason)) {
      return error(400, "VALIDATION");
    }
    return json(201, { id: `mock-report-${Date.now()}` });
  }
  if (method !== "GET") return error(404, "NOT_FOUND");

  const easierFor = path.match(/^\/chapters\/([^/]+)\/easier$/)?.[1];
  if (easierFor) {
    const easier = buildEasierChapter(easierFor, "tr");
    return easier ? json(200, easier) : error(404, "NOT_FOUND");
  }

  if (path === `/stories/${MOCK_STORY_ID}`) return json(200, buildStoryDetail());

  const chapterId = path.match(/^\/chapters\/([^/]+)$/)?.[1];
  const easierChapter = chapterId?.endsWith("-easier") ? buildEasierChapter(chapterId.slice(0, -7), "tr") : null;
  if (easierChapter) {
    return json(200, easierChapter, { ETag: `"${chapterId}-v1-tr"` });
  }
  if (chapterId === MOCK_CHAPTER_SHORT_ID || chapterId === MOCK_CHAPTER_LONG_ID) {
    // Mock yalnızca Türkçe anlam üretir; ana dil başka olsa da glossLanguage dürüstçe "tr" döner.
    const glossLanguage: LanguageCode = "tr";
    const etag = `"${chapterId}-v1-${glossLanguage}"`;
    if (headers["If-None-Match"] === etag) return new Response(null, { status: 304, headers: { ETag: etag } });
    const chapter =
      chapterId === MOCK_CHAPTER_SHORT_ID ? buildShortChapter(glossLanguage) : buildLongChapter(glossLanguage);
    return json(200, chapter, { ETag: etag });
  }
  return error(404, "NOT_FOUND");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockFetch(url: string, init: RequestInit): Promise<Response> {
  if (mockState.delayMs > 0) await sleep(mockState.delayMs);

  const failure = mockState.failures.shift();
  if (failure) {
    const headers: Record<string, string> = {};
    if (failure.retryAfterSec !== undefined) headers["Retry-After"] = String(failure.retryAfterSec);
    return json(
      failure.status,
      { code: failure.code, message: `mock ${failure.code}`, resetAt: failure.resetAt } satisfies ApiError,
      headers,
    );
  }

  const afterVersion = url.slice(url.indexOf("/v1") + 3);
  const path = afterVersion.split("?")[0];
  const body = typeof init.body === "string" ? (JSON.parse(init.body) as unknown) : null;
  return route(
    (init.method ?? "GET").toUpperCase(),
    path,
    (init.headers ?? {}) as Record<string, string>,
    body,
  );
}
