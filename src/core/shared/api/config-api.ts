import { http } from "./http-client";

export function getConfig(): Promise<AppConfig> {
  return http.get<AppConfig>("/config", { auth: false });
}
