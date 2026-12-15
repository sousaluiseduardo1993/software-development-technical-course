import { ExportActionsCard } from "@/features/exports/components/ExportActionsCard";
import { PageShell } from "@/shared/components";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useAsyncActionController } from "@/shared/hooks/useAsyncActionController";
import { useExportReports } from "@/shared/hooks/useExportReports";

export function ExportPage() {
  const { exportCsv, exportPdf } = useExportReports();
  const { notify } = useNotify();
  const { busy, run } = useAsyncActionController({ notify });

  async function onExportCsv() {
    await run(() => exportCsv(), {
      successMessage: "Exportação CSV iniciada.",
      errorMessage: "Falha ao exportar CSV.",
    });
  }

  async function onExportPdf() {
    await run(() => exportPdf(), {
      successMessage: "Exportação PDF iniciada.",
      errorMessage: "Falha ao exportar PDF.",
    });
  }

  return (
    <PageShell
      id="view-export"
      ariaLabel="Exportar dados"
      layout="dashboard-page"
    >
      <ExportActionsCard busy={busy} onExportCsv={onExportCsv} onExportPdf={onExportPdf} />
    </PageShell>
  );
}
