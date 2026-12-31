import { useState } from "react";
import { ApiException } from "@/core/shared/api";
import { sendReport } from "../services/report-api";

type Reason = ReportRequest["reason"];

// Cümle bildirme akışı: cümle seçilir, sebep ve not girilir, gönderilir.
export function useReport(chapterId: string | undefined) {
  const [sentenceId, setSentenceId] = useState<string | null>(null);
  const [reason, setReason] = useState<Reason>("wrong_meaning");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);

  const open = (id: string) => {
    setSentenceId(id);
    setReason("wrong_meaning");
    setNote("");
    setSent(false);
    setErrorCode(null);
  };

  const submit = async () => {
    if (!chapterId || !sentenceId) return;
    setSending(true);
    setErrorCode(null);
    try {
      await sendReport({
        chapterId,
        sentenceId,
        reason,
        note: note.trim() ? note.trim().slice(0, 500) : null,
      });
      setSent(true);
    } catch (error) {
      setErrorCode(error instanceof ApiException ? error.code : "INTERNAL");
    } finally {
      setSending(false);
    }
  };

  return {
    sentenceId,
    reason,
    note,
    sending,
    sent,
    errorCode,
    open,
    close: () => setSentenceId(null),
    setReason,
    setNote,
    submit,
  };
}
