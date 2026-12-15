import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import { resolvePostAuthTarget } from "@/shared/navigation/publicNavigation";
import { preloadDashboardRoutes } from "@/shared/navigation/routePreloader";
import { useAsyncFormController } from "@/shared/hooks/useAsyncFormController";
import { PASSWORD_MIN_LENGTH, validateRegisterForm } from "@/features/auth/utils/schemas";
import { AppButton, FormLayout, AppInput } from "@/shared/components";
import type { ChangeEvent } from "react";
export function RegisterForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { register } = useAuth();

  const {
    values: form,
    setFieldValue,
    error,
    busy: loading,
    submit: submitRegister,
  } = useAsyncFormController({
    initialValues: { name: "", email: "", password: "" },
    validate: validateRegisterForm,
    onSubmit: async (values) => {
      await register(values);
      const target = resolvePostAuthTarget(location.state?.from);
      navigate(target, { replace: true });
      void preloadDashboardRoutes({ immediate: true, strategy: "core" }).catch(() => undefined);
    },
    onError: (submitError: unknown) =>
      submitError &&
      typeof submitError === "object" &&
      "message" in submitError &&
      typeof submitError.message === "string"
        ? submitError.message
        : "Falha ao realizar cadastro.",
  });

  return (
    <FormLayout
      onSubmit={submitRegister}
      error={error}
      busy={loading}
      density="comfortable"
      actions={
        <AppButton type="submit" action="primary" loading={loading} fullWidth>
          Cadastrar
        </AppButton>
      }
    >
      <AppInput
        label="Nome"
        required
        autoComplete="name"
        disabled={loading}
        value={form.name}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setFieldValue("name", event.target.value)}
        placeholder="Seu nome"
        density="comfortable"
        fullWidth
      />

      <AppInput
        label="E-mail"
        type="email"
        required
        autoComplete="email"
        disabled={loading}
        value={form.email}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setFieldValue("email", event.target.value)}
        placeholder="seu@email.com"
        density="comfortable"
        fullWidth
      />

      <AppInput
        label="Senha"
        type="password"
        required
        autoComplete="new-password"
        disabled={loading}
        value={form.password}
        onChange={(event: ChangeEvent<HTMLInputElement>) => setFieldValue("password", event.target.value)}
        placeholder="••••••••"
        helperText={`Use pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`}
        density="comfortable"
        fullWidth
      />
    </FormLayout>
  );
}

