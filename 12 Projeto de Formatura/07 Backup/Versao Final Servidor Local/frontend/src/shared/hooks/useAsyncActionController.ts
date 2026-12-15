import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type NotifyLevel = "success" | "error";

type ActionControllerRunOptions<TResult> = {
  keepFeedback?: boolean;
  successMessage?: string;
  errorMessage?: string;
  silentSuccessToast?: boolean;
  silentErrorToast?: boolean;
  onSuccess?: (result: TResult) => void;
  onError?: (error: unknown, message: string) => void;
};

type ActionControllerResult<TResult> =
  | { ok: true; result: TResult }
  | { ok: false; error: string };

type UseAsyncActionControllerOptions = {
  notify?: (message: string, level: NotifyLevel) => void;
};

function resolveErrorMessage(error: unknown, fallback?: string): string {
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  if (typeof error === "string" && error.trim()) return error.trim();
  return fallback?.trim() || "Não foi possível concluir a operação.";
}

export function useAsyncActionController({ notify }: UseAsyncActionControllerOptions = {}) {
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const notifyRef = useRef(notify);
  const latestRunRef = useRef(0);
  const pendingCountRef = useRef(0);

  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  const busy = pendingCount > 0;

  const reset = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  const run = useCallback(
    async <TResult>(
      action: () => Promise<TResult> | TResult,
      options: ActionControllerRunOptions<TResult> = {}
    ): Promise<ActionControllerResult<TResult>> => {
      if (typeof action !== "function") {
        return { ok: false, error: "Ação inválida." };
      }

      const runId = latestRunRef.current + 1;
      latestRunRef.current = runId;

      if (!options.keepFeedback) {
        setError("");
        setSuccess("");
      }

      pendingCountRef.current += 1;
      setPendingCount(pendingCountRef.current);

      try {
        const result = await action();
        const successMessage = String(options.successMessage || "").trim();

        if (successMessage && (options.keepFeedback || runId === latestRunRef.current)) {
          setSuccess(successMessage);
          if (!options.silentSuccessToast) {
            notifyRef.current?.(successMessage, "success");
          }
        }

        options.onSuccess?.(result);
        return { ok: true, result };
      } catch (actionError) {
        const nextError = resolveErrorMessage(actionError, options.errorMessage);

        if (options.keepFeedback || runId === latestRunRef.current) {
          setError(nextError);

          if (!options.silentErrorToast) {
            notifyRef.current?.(nextError, "error");
          }
        }

        options.onError?.(actionError, nextError);
        return { ok: false, error: nextError };
      } finally {
        pendingCountRef.current = Math.max(0, pendingCountRef.current - 1);
        setPendingCount(pendingCountRef.current);
      }
    },
    []
  );

  return useMemo(
    () => ({
      busy,
      error,
      success,
      run,
      reset,
    }),
    [busy, error, reset, run, success]
  );
}
