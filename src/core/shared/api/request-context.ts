interface RequestContext {
  deviceId: string;
  appVersion: string;
  language: LanguageCode;
}

let context: RequestContext = { deviceId: "", appVersion: "0.0.0", language: "en" };

export function setRequestContext(patch: Partial<RequestContext>): void {
  context = { ...context, ...patch };
}

export function getRequestContext(): RequestContext {
  return context;
}
