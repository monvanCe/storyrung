import { http } from "./http-client";
import { setTokens } from "./token-store";

export async function createGuest(
  request: LanguageSelection & { uiLanguage: LanguageCode },
): Promise<AuthSession> {
  const session = await http.post<AuthSession>("/auth/guest", { body: request, auth: false });
  await setTokens({
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    expiresAt: session.expiresAt,
  });
  return session;
}
