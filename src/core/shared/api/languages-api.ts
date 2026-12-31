import { http } from "./http-client";

export function getLanguages(): Promise<LanguagesResponse> {
  return http.get<LanguagesResponse>("/languages", { auth: false });
}
