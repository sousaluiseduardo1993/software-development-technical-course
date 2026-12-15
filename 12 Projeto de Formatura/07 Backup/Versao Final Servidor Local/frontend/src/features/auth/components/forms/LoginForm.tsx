import { Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { useCallback, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import { resolvePostAuthTarget } from "@/shared/navigation/publicNavigation";
import { preloadDashboardRoutes } from "@/shared/navigation/routePreloader";
import { ROUTES } from "@/shared/navigation/routes";
import { useAsyncFormController } from "@/shared/hooks/useAsyncFormController";
import { validateLoginForm } from "@/features/auth/utils/schemas";
import { isEmail } from "@/features/auth/utils/validators";
import { AppButton, AppInput, AppStack, FormDialog, FormLayout } from "@/shared/components";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";
import { getAppTokens } from "@/theme/runtime";

type LoginFormValues = {
  email: string;
  password: string;
};

type ResetPasswordResponse = {
  token_local?: string;
};

const ForgotPasswordButton = styled(AppButton)(({ theme }) => ({
  justifySelf: "end",
  alignSelf: "end",
  minHeight: getAppTokens(theme).touch.minTarget,
  paddingLeft: theme.spacing(1),
  paddingRight: theme.spacing(1),
  fontWeight: 750,
}));

const SubmitLoginButton = styled(AppButton)({
  width: "100%",
});

const RecoveryDialog = styled(FormDialog)(({ theme }) => {
  const tokens = getAppTokens(theme);
  const publicUi = getPublicUi(theme);
  const marketingUi = getPublicMarketingUi(theme);

  return {
    backgroundColor:
      "color-mix(in srgb, var(--mui-palette-common-black) 26%, transparent)",
    "& .MuiDialog-paper": {
      width: "min(30rem, calc(100vw - 2rem))",
      maxWidth: "30rem",
      margin: theme.spacing(2),
      overflow: "hidden",
      border: "1px solid",
      borderColor: publicUi.borderColor.soft,
      borderRadius: tokens.component.dialog.radiusDesktop,
      backgroundColor: "var(--mui-palette-background-paper)",
      backgroundImage: marketingUi.surface?.cardBackground,
      boxShadow: publicUi.shadow.floating,
    },
    "& .MuiDialogTitle-root": {
      padding: theme.spacing(3, 3, 1.25),
      fontWeight: 800,
    },
    "& .MuiDialogContent-root": {
      padding: theme.spacing(1.25, 3, 2.5),
      border: 0,
    },
    "& .MuiDialogActions-root": {
      padding: theme.spacing(0, 3, 3),
      gap: theme.spacing(1.25),
    },
    "& .MuiButton-root": {
      minHeight: tokens.touch.minTarget,
      borderRadius: tokens.component.button.radius,
      fontWeight: 800,
    },
    [theme.breakpoints.down("sm")]: {
      "& .MuiDialog-paper": {
        width: `calc(100vw - ${theme.spacing(2.5)})`,
        margin: theme.spacing(1.25),
        borderRadius: tokens.component.dialog.radiusMobile,
      },
      "& .MuiDialogTitle-root": {
        padding: theme.spacing(2.5, 2.5, 1),
      },
      "& .MuiDialogContent-root": {
        padding: theme.spacing(1, 2.5, 2),
      },
      "& .MuiDialogActions-root": {
        padding: theme.spacing(0, 2.5, 2.5),
      },
    },
  };
});

const RecoveryDialogIntro = styled(AppStack)(({ theme }) => ({
  marginBottom: theme.spacing(2),
}));

export function LoginForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, requestPasswordReset } = useAuth();

  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const fromLocation = location.state?.from;
  const targetAfterLogin = useMemo(() => resolvePostAuthTarget(fromLocation), [fromLocation]);
  const {
    values: form,
    setFieldValue,
    error,
    setError,
    success,
    setSuccess,
    busy: loading,
    submit: submitLogin,
  } = useAsyncFormController<LoginFormValues>({
    initialValues: { email: "", password: "" },
    validate: validateLoginForm,
    onSubmit: async (values) => {
      const session = await login({ email: values.email, password: values.password });
      const isAdmin = String(session?.user?.role || "").toLowerCase() === "admin";
      const target = isAdmin ? ROUTES.appAdmin : targetAfterLogin;
      navigate(target, { replace: true });
      void preloadDashboardRoutes({ immediate: true, strategy: "core" }).catch(() => undefined);
      return session;
    },
    onError: (submitError) =>
      submitError instanceof Error && submitError.message
        ? submitError.message
        : "Falha ao realizar login.",
  });

  const handleOpenForgotDialog = useCallback(() => {
    setError("");
    setSuccess("");
    setForgotOpen(true);
  }, [setError, setSuccess]);

  const handleCloseForgotDialog = useCallback(() => {
    setForgotOpen(false);
    setError("");
    setSuccess("");
  }, [setError, setSuccess]);

  const handleForgotEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setForgotEmail(event.target.value);
  }, []);

  async function onForgotSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!isEmail(forgotEmail)) {
      setError("Informe um e-mail válido para redefinição.");
      return;
    }

    try {
      setForgotLoading(true);
      const data = (await requestPasswordReset(forgotEmail)) as ResetPasswordResponse;
      const tokenHint = data?.token_local ? ` Token local: ${data.token_local}` : "";
      setSuccess(`Solicitação processada.${tokenHint}`);
      setForgotEmail("");
      setForgotOpen(false);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Falha ao solicitar redefinição.");
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <>
      <FormLayout
        onSubmit={submitLogin}
        error={forgotOpen ? "" : error}
        success={forgotOpen ? "" : success}
        busy={loading}
        actions={
          <SubmitLoginButton
            type="submit"
            action="primary"
            loading={loading}
            loadingPosition="center"
          >
            Entrar
          </SubmitLoginButton>
        }
        density="comfortable"
      >
        <AppInput
          label="E-mail"
          type="email"
          autoComplete="email"
          placeholder="seu@email.com"
          required
          disabled={loading}
          value={form.email}
          onChange={(event: ChangeEvent<HTMLInputElement>) => setFieldValue("email", event.target.value)}
          density="comfortable"
          fullWidth
        />

        <AppInput
          label="Senha"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          required
          disabled={loading}
          value={form.password}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            setFieldValue("password", event.target.value)
          }
          density="comfortable"
          fullWidth
        />

        <ForgotPasswordButton
          type="button"
          action="quiet"
          onClick={handleOpenForgotDialog}
          disabled={loading}
        >
          Esqueceu sua senha?
        </ForgotPasswordButton>
      </FormLayout>

      <RecoveryDialog
        closeOnOverlayClick
        open={forgotOpen}
        onClose={handleCloseForgotDialog}
        maxWidth="sm"
        title="Recuperar acesso"
        busy={forgotLoading}
        dialogProps={{
          fullScreen: false,
          fullWidth: true,
          "aria-describedby": "recovery-dialog-description",
        }}
        actions={
          <>
            <AppButton
              type="button"
              action="quiet"
              onClick={handleCloseForgotDialog}
              disabled={forgotLoading}
            >
              Cancelar
            </AppButton>
            <AppButton
              type="submit"
              form="forgotPasswordForm"
              action="primary"
              loading={forgotLoading}
            >
              Enviar instruções
            </AppButton>
          </>
        }
      >
        <FormLayout
          id="forgotPasswordForm"
          onSubmit={onForgotSubmit}
          spacing={2}
          busy={forgotLoading}
          error={error}
          success={forgotOpen ? success : ""}
          density="comfortable"
        >
          <RecoveryDialogIntro spacing={0.75}>
            <Typography id="recovery-dialog-description" variant="body2" color="text.secondary">
              Informe o e-mail cadastrado para receber as instruções de redefinição de senha.
            </Typography>
          </RecoveryDialogIntro>
          <AppInput
            id="forgot_email"
            label="E-mail"
            type="email"
            autoComplete="email"
            placeholder="seu@email.com"
            required
            disabled={forgotLoading}
            value={forgotEmail}
            onChange={handleForgotEmailChange}
            density="comfortable"
            fullWidth
          />
        </FormLayout>
      </RecoveryDialog>
    </>
  );
}

