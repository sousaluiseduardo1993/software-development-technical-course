import { useEffect, useMemo, useRef } from "react";
import type { ChangeEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import { ROUTES } from "@/shared/navigation/routes";
import { useAsyncFormController } from "@/shared/hooks/useAsyncFormController";
import { PASSWORD_MIN_LENGTH, validateResetPasswordForm } from "@/features/auth/utils/schemas";
import { AppButton, AppInput, FormLayout } from "@/shared/components";

type ResetPasswordValues = {
  newPassword: string;
  confirmPassword: string;
};

function toErrorMessage(error: unknown): string {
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
  return "Não foi possível redefinir a senha.";
}

export function ResetPasswordForm() {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const redirectTimeoutRef = useRef<number | null>(null);
  const {
    values,
    setFieldValue,
    error,
    success,
    busy: loading,
    submit: submitReset,
  } = useAsyncFormController<ResetPasswordValues, ResetPasswordValues>({
    initialValues: { newPassword: "", confirmPassword: "" },
    validate: (formValues) =>
      validateResetPasswordForm({
        token,
        newPassword: formValues.newPassword,
        confirmPassword: formValues.confirmPassword,
      }),
    onSubmit: async (formValues) => {
      await resetPassword({ token, newPassword: formValues.newPassword });
      redirectTimeoutRef.current = window.setTimeout(() => navigate(ROUTES.login), 1200);
      return formValues;
    },
    onSuccess: () => "Senha atualizada com sucesso. Você será redirecionado para o login.",
    onError: (submitError) => toErrorMessage(submitError),
  });

  useEffect(() => {
    return () => {
      if (redirectTimeoutRef.current !== null) {
        window.clearTimeout(redirectTimeoutRef.current);
      }
    };
  }, []);

  return (
    <FormLayout
      onSubmit={submitReset}
      error={error}
      success={success}
      busy={loading}
      density="comfortable"
      actions={
        <AppButton type="submit" action="primary" loading={loading} fullWidth>
          Atualizar senha
        </AppButton>
      }
    >
      <AppInput
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        required
        disabled={loading}
        value={values.newPassword}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setFieldValue("newPassword", event.target.value)
        }
        placeholder="••••••••"
        helperText={`Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`}
        density="comfortable"
        fullWidth
      />

      <AppInput
        label="Confirmar senha"
        type="password"
        autoComplete="new-password"
        required
        disabled={loading}
        value={values.confirmPassword}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setFieldValue("confirmPassword", event.target.value)
        }
        placeholder="••••••••"
        density="comfortable"
        fullWidth
      />
    </FormLayout>
  );
}

