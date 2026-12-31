import { useCallback, useEffect, useState } from "react";
import { ApiException } from "@/core/shared/api";

export function useLoader<T>(load: () => Promise<T>): {
  state: LoadState<T>;
  reload: () => void;
} {
  const [state, setState] = useState<LoadState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load().then(
      (data) => !cancelled && setState({ status: "ready", data }),
      (error: unknown) =>
        !cancelled &&
        setState({
          status: "error",
          code: error instanceof ApiException ? error.code : "INTERNAL",
        }),
    );
    return () => {
      cancelled = true;
    };
    // load her çağrıda yeni fonksiyon olabilir; yeniden yükleme yalnızca attempt ile tetiklenir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);
  return { state, reload };
}
