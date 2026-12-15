import { AlertTitle, Typography, useTheme } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppAlert, AppButton, ErrorState, LoadingState } from "@/shared/components";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { getAppTokens } from "@/theme/runtime";
import { useConfirmEmail } from "@/features/auth/hooks/useConfirmEmail";
import { RefreshRoundedIcon } from "@/shared/ui/icons";
import { getPublicMarketingUi, getPublicUi } from "@/shared/ui/public/publicUi";

const ConfirmEmailStateSurface = styled("div")(({ theme }) => ({
  minWidth: 0,
  padding: theme.spacing(2.5),
  border: "1px solid",
  borderColor: getPublicUi(theme).borderColor.soft,
  borderRadius: getPublicUi(theme).radius.lg,
  backgroundColor:
    getPublicMarketingUi(theme).surface?.benefitBackground ||
    "var(--mui-palette-background-paper)",
}));

const ConfirmEmailSuccessAlert = styled(AppAlert)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
  borderColor: getPublicUi(theme).borderColor.soft,
}));

function normalizeConfirmEmailError(error: string): string {
  if (error === "Token de confirmacao ausente.") {
    return "Token de confirmação ausente.";
  }
  if (error === "Nao foi possivel confirmar o e-mail.") {
    return "Não foi possível confirmar o e-mail.";
  }
  return error;
}

export function ConfirmEmailCard() {
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);
  const theme = useTheme();
  const feedback = getAppTokens(theme).states.feedback;

  const { loading, error, success, retry } = useConfirmEmail(token);

  if (loading) {
    return (
      <ConfirmEmailStateSurface>
        <LoadingState
          label="Aguarde, estamos confirmando seu e-mail..."
          density="comfortable"
        />
      </ConfirmEmailStateSurface>
    );
  }

  if (error) {
    return (
      <ConfirmEmailStateSurface>
        <ErrorState
          title="Não foi possível confirmar o e-mail."
          description={normalizeConfirmEmailError(error)}
          density="comfortable"
          action={
            <AppButton
              type="button"
              action="secondary"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => void retry()}
              fullWidth
            >
              Tentar novamente
            </AppButton>
          }
        />
      </ConfirmEmailStateSurface>
    );
  }

  return (
    <ConfirmEmailSuccessAlert
      severity="success"
      variant="outlined"
      data-feedback-state={feedback.success}
    >
      <AlertTitle>Confirmação concluída</AlertTitle>
      <Typography variant="body2">{success}</Typography>
    </ConfirmEmailSuccessAlert>
  );
}

