export const API_MODE: ApiMode =
  process.env.EXPO_PUBLIC_API_MODE === "live" ? "live" : "mock";

export const API_BASE_URL: string =
  API_MODE === "mock"
    ? "https://mock.storyrung.invalid"
    : (process.env.EXPO_PUBLIC_API_BASE_URL ?? "");
