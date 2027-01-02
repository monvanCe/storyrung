import { mockState } from "./controls";
import {
  buildCatalogChapter,
  buildCatalogEasier,
  getCatalogStoryDetail,
  getCategoryDetail,
  getFirstStory,
  getLevelStatus,
  getRecommendations,
  getSeriesDetail,
  listCategories,
  listLibrary,
  listMyLibrary,
  setFollowing,
} from "./catalog";
import { getSyncChanges, postSyncEvents } from "./sync";
import { getWordDetail, listMyWords } from "./words";
import { changeLevel, createQuiz, submitQuiz } from "./level";
import { placementSentences, submitPlacement } from "./onboarding";
import {
  buildEasierChapter,
  buildLongChapter,
  buildShortChapter,
  MOCK_CHAPTER_LONG_ID,
  MOCK_CHAPTER_SHORT_ID,
} from "./story-lantern";
import {
  buildMe,
  buildProfile,
  configFixture,
  languagesMultiFixture,
  languagesSingleFixture,
} from "./fixtures";

const ACCESS_LIFETIME_MS = 15 * 60 * 1000;

function json(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function error(
  status: number,
  code: ApiError["code"],
  extra: Partial<ApiError> = {},
): Response {
  return json(status, {
    code,
    message: `mock ${code}`,
    ...extra,
  } satisfies ApiError);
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
    user: {
      id: profile.id,
      isAnonymous: profile.isAnonymous,
      linkedProviders: [],
    },
  };
}

function hasValidAccess(headers: Record<string, string>): boolean {
  const header = headers.Authorization ?? "";
  return (
    header.startsWith("Bearer ") && mockState.accessTokens.has(header.slice(7))
  );
}

function route(
  method: string,
  path: string,
  headers: Record<string, string>,
  body: unknown,
  query: URLSearchParams,
): Response {
  const key = `${method} ${path}`;
  switch (key) {
    case "GET /config":
      return json(200, configFixture);
    case "GET /languages":
      return json(
        200,
        mockState.languagesVariant === "multi"
          ? languagesMultiFixture
          : languagesSingleFixture,
      );
    case "POST /auth/guest": {
      const request = body as Partial<
        LanguageSelection & {
          uiLanguage: LanguageCode;
          analyticsConsent: boolean;
        }
      > | null;
      if (
        !request?.nativeLanguage ||
        !request.targetLanguage ||
        !request.uiLanguage
      ) {
        return error(400, "VALIDATION");
      }
      mockState.profile = buildProfile({
        nativeLanguage: request.nativeLanguage,
        targetLanguage: request.targetLanguage,
        uiLanguage: request.uiLanguage,
        analyticsConsent: request.analyticsConsent === true,
      });
      return json(201, issueSession(mockState.profile));
    }
    case "POST /auth/refresh": {
      const { refreshToken } = (body ?? {}) as { refreshToken?: string };
      if (
        !refreshToken ||
        !mockState.refreshTokens.has(refreshToken) ||
        !mockState.profile
      ) {
        return error(401, "UNAUTHORIZED");
      }
      mockState.refreshTokens.delete(refreshToken);
      return json(200, issueSession(mockState.profile));
    }
    case "GET /me":
      if (!hasValidAccess(headers) || !mockState.profile)
        return error(401, "UNAUTHORIZED");
      return json(200, buildMe(mockState.profile));
    default:
      return routeContent(method, path, headers, body, query);
  }
}

function routeContent(
  method: string,
  path: string,
  headers: Record<string, string>,
  body: unknown,
  query: URLSearchParams,
): Response {
  if (!hasValidAccess(headers) || !mockState.profile)
    return error(401, "UNAUTHORIZED");

  if (method === "POST" && path === "/reports") {
    const report = body as Partial<ReportRequest> | null;
    const reasons = ["inappropriate", "wrong_meaning", "too_hard", "other"];
    if (
      !report?.chapterId ||
      !report.reason ||
      !reasons.includes(report.reason)
    ) {
      return error(400, "VALIDATION");
    }
    return json(201, { id: `mock-report-${Date.now()}` });
  }
  if (method === "POST" && path === "/onboarding/placement") {
    const result = submitPlacement(body as Partial<PlacementRequest> | null);
    return result ? json(200, result) : error(400, "VALIDATION");
  }
  if (method === "POST" && path === "/sync/events") {
    const ack = postSyncEvents(body as Partial<SyncEventsRequest> | null);
    if (ack === "TOO_LARGE") return error(413, "VALIDATION");
    return ack === "VALIDATION" ? error(400, "VALIDATION") : json(200, ack);
  }
  if (method === "GET" && path === "/sync/changes") {
    const changes = getSyncChanges(query.get("since"));
    return changes === "VALIDATION" ? error(400, "VALIDATION") : json(200, changes);
  }
  if (method === "POST" && path === "/level/quiz") {
    const target = (body as Partial<QuizRequest> | null)?.targetLevel;
    return target ? json(201, createQuiz(target)) : error(400, "VALIDATION");
  }
  const quizSubmit = path.match(/^\/level\/quiz\/([^/]+)\/submit$/)?.[1];
  if (quizSubmit && method === "POST") {
    const result = submitQuiz(quizSubmit, body as Partial<QuizSubmitRequest> | null);
    if (result === "NOT_FOUND") return error(404, "NOT_FOUND");
    if (result === "CONFLICT") return error(409, "CONFLICT");
    return result === "VALIDATION" ? error(400, "VALIDATION") : json(200, result);
  }
  if (method === "POST" && path === "/level/change") {
    const result = changeLevel(body as Partial<LevelChangeRequest> | null);
    return result ? json(200, result) : error(400, "VALIDATION");
  }
  const followId = path.match(/^\/series\/([^/]+)\/follow$/)?.[1];
  if (followId && (method === "POST" || method === "DELETE")) {
    const result = setFollowing(followId, method === "POST");
    return result ? json(200, result) : error(404, "NOT_FOUND");
  }
  const seriesPatch = path.match(/^\/series\/([^/]+)$/)?.[1];
  if (seriesPatch && method === "PATCH") {
    const status = (body as Partial<UpdateSeriesRequest> | null)?.status;
    const found = getSeriesDetail(seriesPatch);
    if (!found || !status) return error(found ? 400 : 404, found ? "VALIDATION" : "NOT_FOUND");
    return json(200, { ...found.series, status });
  }
  const nextFor = path.match(/^\/series\/([^/]+)\/next$/)?.[1];
  if (nextFor && method === "POST") {
    return getSeriesDetail(nextFor) ? json(202, { jobId: `mock-job-next-${nextFor}` }) : error(404, "NOT_FOUND");
  }
  const storyDelete = path.match(/^\/stories\/([^/]+)$/)?.[1];
  if (storyDelete && method === "DELETE") return new Response(null, { status: 204 });
  const notifyId = path.match(/^\/categories\/([^/]+)\/notify$/)?.[1];
  if (notifyId && (method === "POST" || method === "DELETE")) {
    if (!listCategories().some((category) => category.id === notifyId)) return error(404, "NOT_FOUND");
    if (method === "POST") mockState.notifyCategories.add(notifyId);
    else mockState.notifyCategories.delete(notifyId);
    return json(200, { notifyRequested: method === "POST" });
  }
  if (method !== "GET") return error(404, "NOT_FOUND");

  if (path === "/categories") return json(200, { items: listCategories() });
  if (path === "/library") return json(200, listLibrary(query));
  if (path === "/me/library")
    return json(200, listMyLibrary(query.get("filter") ?? "all"));
  if (path === "/recommendations")
    return json(200, { items: getRecommendations() });
  if (path === "/level/status") return json(200, getLevelStatus());
  if (path === "/me/words") return json(200, listMyWords(query));
  if (path === "/onboarding/placement")
    return json(200, { sentences: placementSentences() });
  if (path === "/onboarding/first-story") return json(200, getFirstStory());
  const wordId = path.match(/^\/words\/([^/]+)$/)?.[1];
  if (wordId) {
    const detail = getWordDetail(wordId);
    return detail ? json(200, detail) : error(404, "NOT_FOUND");
  }
  const categoryId = path.match(/^\/categories\/([^/]+)$/)?.[1];
  if (categoryId) {
    const detail = getCategoryDetail(categoryId);
    return detail ? json(200, detail) : error(404, "NOT_FOUND");
  }
  const seriesId = path.match(/^\/series\/([^/]+)$/)?.[1];
  if (seriesId) {
    const detail = getSeriesDetail(seriesId);
    return detail ? json(200, detail) : error(404, "NOT_FOUND");
  }
  const storyId = path.match(/^\/stories\/([^/]+)$/)?.[1];
  if (storyId) {
    const detail = getCatalogStoryDetail(storyId);
    return detail ? json(200, detail) : error(404, "NOT_FOUND");
  }

  const easierFor = path.match(/^\/chapters\/([^/]+)\/easier$/)?.[1];
  if (easierFor) {
    const easier = buildEasierChapter(easierFor, "tr") ?? buildCatalogEasier(easierFor, "tr");
    return easier ? json(200, easier) : error(404, "NOT_FOUND");
  }

  const chapterId = path.match(/^\/chapters\/([^/]+)$/)?.[1];
  const easierChapter = chapterId?.endsWith("-easier")
    ? (buildEasierChapter(chapterId.slice(0, -7), "tr") ?? buildCatalogEasier(chapterId.slice(0, -7), "tr"))
    : null;
  if (easierChapter) {
    return json(200, easierChapter, { ETag: `"${chapterId}-v1-tr"` });
  }
  if (
    chapterId === MOCK_CHAPTER_SHORT_ID ||
    chapterId === MOCK_CHAPTER_LONG_ID
  ) {
    // Mock yalnızca Türkçe anlam üretir; ana dil başka olsa da glossLanguage dürüstçe "tr" döner.
    const glossLanguage: LanguageCode = "tr";
    const etag = `"${chapterId}-v1-${glossLanguage}"`;
    if (headers["If-None-Match"] === etag)
      return new Response(null, { status: 304, headers: { ETag: etag } });
    const chapter =
      chapterId === MOCK_CHAPTER_SHORT_ID
        ? buildShortChapter(glossLanguage)
        : buildLongChapter(glossLanguage);
    return json(200, chapter, { ETag: etag });
  }
  const catalogChapter = chapterId
    ? buildCatalogChapter(chapterId, "tr")
    : null;
  if (catalogChapter)
    return json(200, catalogChapter, { ETag: `"${chapterId}-v1-tr"` });
  return error(404, "NOT_FOUND");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockFetch(
  url: string,
  init: RequestInit,
): Promise<Response> {
  // Web'de tarayıcı çevrimdışıyken (uçak modu) ağ isteği gerçek sunucudaki gibi düşer.
  if (globalThis.navigator?.onLine === false) throw new TypeError("Network request failed");
  if (mockState.delayMs > 0) await sleep(mockState.delayMs);

  const failure = mockState.failures.shift();
  if (failure) {
    const headers: Record<string, string> = {};
    if (failure.retryAfterSec !== undefined)
      headers["Retry-After"] = String(failure.retryAfterSec);
    return json(
      failure.status,
      {
        code: failure.code,
        message: `mock ${failure.code}`,
        resetAt: failure.resetAt,
      } satisfies ApiError,
      headers,
    );
  }

  const afterVersion = url.slice(url.indexOf("/v1") + 3);
  const path = afterVersion.split("?")[0];
  const body =
    typeof init.body === "string" ? (JSON.parse(init.body) as unknown) : null;
  return route(
    (init.method ?? "GET").toUpperCase(),
    path,
    (init.headers ?? {}) as Record<string, string>,
    body,
    new URLSearchParams(url.split("?")[1] ?? ""),
  );
}
