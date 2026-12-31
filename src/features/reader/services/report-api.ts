import { http } from "@/core/shared/api";

export function sendReport(request: ReportRequest): Promise<{ id: string }> {
  return http.post<{ id: string }>("/reports", { body: request });
}
