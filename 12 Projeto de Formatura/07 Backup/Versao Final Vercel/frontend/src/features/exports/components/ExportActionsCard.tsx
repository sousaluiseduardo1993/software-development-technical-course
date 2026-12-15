import { AppButton, AppCard, AppStack } from "@/shared/components";
import type { ReactElement } from "react";
import DownloadRoundedIcon from "@/shared/ui/icons/DownloadRounded";
import PictureAsPdfRoundedIcon from "@/shared/ui/icons/PictureAsPdfRounded";
import { Chip, Grid, LinearProgress, Typography } from "@/shared/ui/mui";
type ExportActionsCardProps = {
  busy: boolean;
  onExportCsv: () => void | Promise<void>;
  onExportPdf: () => void | Promise<void>;
};

export function ExportActionsCard({
  busy,
  onExportCsv,
  onExportPdf,
}: ExportActionsCardProps): ReactElement {
  return (
    <AppCard
      className="dashboard-export-card"
      layout="dashboard-panel"
      title={<Typography variant="h5">Exportar dados</Typography>}
      subtitle="Gere relatórios completos do seu histórico no formato mais adequado para você."
      aria-busy={busy ? "true" : "false"}
    >
      <Grid container spacing={1.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-export-option"
            layout="dashboard-kpi"
            title="Planilha CSV"
            actions={<Chip size="small" label="CSV" color="primary" />}
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography color="text.secondary">
              Ideal para analisar, filtrar e organizar seus registros em planilhas.
            </Typography>
            <AppButton
              type="button"
              id="exportCsv"
              action="primary"
              fullWidth
              startIcon={<DownloadRoundedIcon />}
              onClick={onExportCsv}
              disabled={busy}
            >
              Exportar CSV
            </AppButton>
          </AppCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-export-option"
            layout="dashboard-kpi"
            title="Relatório PDF"
            actions={<Chip size="small" label="PDF" color="secondary" />}
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography color="text.secondary">
              Ideal para arquivar, compartilhar ou consultar uma versão pronta para leitura.
            </Typography>
            <AppButton
              type="button"
              id="exportPdf"
              action="secondary"
              fullWidth
              startIcon={<PictureAsPdfRoundedIcon />}
              onClick={onExportPdf}
              disabled={busy}
            >
              Exportar PDF
            </AppButton>
          </AppCard>
        </Grid>
      </Grid>

      {busy ? (
        <AppStack
          role="status"
          aria-live="polite"
          spacing={0.75}
          className="dashboard-export-progress"
        >
          <LinearProgress aria-hidden="true" />
          <Typography variant="body2" color="text.secondary">
            Preparando o arquivo solicitado…
          </Typography>
        </AppStack>
      ) : null}
    </AppCard>
  );
}
