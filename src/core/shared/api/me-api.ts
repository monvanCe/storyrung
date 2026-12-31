import { http } from "./http-client";

export function getMe(): Promise<MeResponse> {
  return http.get<MeResponse>("/me");
}
