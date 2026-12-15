import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "@/features/auth/services/authService";
import { useAuth } from "@/shared/auth/AuthProvider";
import { ROUTES } from "@/shared/navigation/routes";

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
  const navigate = useNavigate();
  const { logout } = useAuth();
  const isMountedRef = useRef(true);
  const redirectTimeoutRef = useRef<number | null>(null);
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
      await logout();
      if (isMountedRef.current) {
        setSuccess("E-mail confirmado. Redirecionando para o login...");
        redirectTimeoutRef.current = window.setTimeout(() => {
          navigate(ROUTES.login, { replace: true });
        }, 1200);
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
  }, [logout, navigate, token]);

  useEffect(() => {
    isMountedRef.current = true;
    void runConfirmation();

    return () => {
      isMountedRef.current = false;
      if (redirectTimeoutRef.current != null) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, [runConfirmation]);

  return {
    loading,
    error,
    success,
    retry: runConfirmation,
  };
}
