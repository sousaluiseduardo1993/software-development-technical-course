import { Typography } from "@/shared/ui/mui";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { AppButton, AppCard, ErrorState, PageShell } from "@/shared/components";
import { reportError } from "@/services/telemetry";

type AppErrorBoundaryProps = {
  children: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
};

type AppErrorBoundaryState = {
  hasError: boolean;
  message: string;
};

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Erro inesperado em tempo de execucao.",
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    reportError(error, {
      source: "AppErrorBoundary",
      phase: "render",
      componentStack: errorInfo?.componentStack || "",
    });

    if (typeof this.props.onError === "function") {
      this.props.onError(error, errorInfo);
    }
  }

  override render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <PageShell ariaLabel="Erro da aplicacao" layout="feedback">
        <AppCard
          layout="feedback-card"
          title={<Typography variant="h4">Ocorreu um erro inesperado</Typography>}
          subtitle="O aplicativo falhou durante a renderizacao. Recarregue e tente novamente."
        >
          <ErrorState
            title="Falha de renderizacao"
            description={this.state.message}
            severity="error"
            surface="inline"
          />
          <AppButton action="primary" onClick={() => window.location.reload()}>
            Recarregar aplicativo
          </AppButton>
        </AppCard>
      </PageShell>
    );
  }
}
