import { useCallback, useEffect, useRef, useState } from "react";
import { authService } from "@/features/auth/services/authService";

type UseConfirmEmailResult = {
  loading: boolean;
  error: string;
  success: string;
  retry: () => Promise<void>;
};

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string" &&
    String((error as { message?: unknown }).message).trim()
  ) {
    return String((error as { message?: unknown }).message);
  }
  return fallback;
}

export function useConfirmEmail(token: string): UseConfirmEmailResult {
  const isMountedRef = useRef(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const runConfirmation = useCallback(async () => {
    if (!token) {
      if (isMountedRef.current) {
        setError("Token de confirmacao ausente.");
        setSuccess("");
        setLoading(false);
      }
      return;
    }

    try {
      if (isMountedRef.current) {
        setLoading(true);
        setError("");
        setSuccess("");
      }
      await authService.confirmEmail(token);
      if (isMountedRef.current) {
        setSuccess("E-mail confirmado com sucesso.");
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(toErrorMessage(err, "Nao foi possivel confirmar o e-mail."));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [token]);

  useEffect(() => {
    isMountedRef.current = true;
    void runConfirmation();

    return () => {
      isMountedRef.current = false;
    };
  }, [runConfirmation]);

  return {
    loading,
    error,
    success,
    retry: runConfirmation,
  };
}
