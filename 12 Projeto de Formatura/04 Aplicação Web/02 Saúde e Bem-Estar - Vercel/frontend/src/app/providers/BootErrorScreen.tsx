import type { ReactElement } from "react";
import { useEffect } from "react";
import { Typography } from "@/shared/ui/mui";
import { AppCard, ErrorState, PageShell } from "@/shared/components";
import { getRuntimeConfig } from "@/services/config/runtime";
import { reportError } from "@/services/telemetry";

type BootErrorScreenProps = {
  error: unknown;
};

function toErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return "Não foi possível iniciar o aplicativo.";
}

export function BootErrorScreen({ error }: BootErrorScreenProps): ReactElement {
  useEffect(() => {
    reportError(error, {
      source: "BootErrorScreen",
      phase: "boot",
    });
  }, [error]);

  const appName = (() => {
    try {
      return getRuntimeConfig().appName;
    } catch {
      return "App";
    }
  })();

  const details = toErrorMessage(error);

  return (
    <PageShell ariaLabel="Falha de inicializacao" layout="feedback">
      <AppCard
        layout="feedback-card"
        title={<Typography variant="h4">{appName} não conseguiu iniciar</Typography>}
        subtitle="Verifique o ambiente local: backend ativo e arquivo .env configurado no frontend."
      >
        <Typography color="text.secondary">
          Dica rapida: copie .env.example para .env e configure VITE_API_BASE_URL antes de iniciar.
        </Typography>
        <ErrorState
          title="Falha na inicializacao"
          description={details}
          severity="error"
          surface="inline"
        />
      </AppCard>
    </PageShell>
  );
}
