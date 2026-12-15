import { ActionBar, AppButton, AppCard, SettingsSectionCard, AppStack, AppInput } from "@/shared/components";
import type { ChangeEvent, ReactElement } from "react";
import { Grid, Typography } from "@/shared/ui/mui";
import type { PrivacyDataSectionProps } from "@/features/account/types/accountPage.types";

export function PrivacyDataSection({
  section,
  deletePwd,
  exportingCsv,
  exportingPdf,
  deletingAccount,
  onDeletePwdChange,
  onExportCsv,
  onExportPdf,
  onDeleteAccount,
}: PrivacyDataSectionProps): ReactElement {
  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--privacy"
      subtitle="Controle exportação de dados e ações sensíveis da conta."
      contentClassName="dashboard-card-content dashboard-card-content--compact"
    >
      <Grid container spacing={{ xs: 1.25, md: 1.5 }} className="dashboard-account-split-grid">
        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-account-subcard"
            layout="dashboard-kpi"
            title="Exportação de dados"
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography color="text.secondary">
              Gere uma cópia dos seus dados em CSV ou PDF para auditoria pessoal.
            </Typography>
            <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
              <AppButton
                id="accountExportCsv"
                action="secondary"
                type="button"
                disabled={exportingCsv || deletingAccount}
                onClick={onExportCsv}
              >
                Exportar CSV
              </AppButton>
              <AppButton
                id="accountExportPdf"
                action="secondary"
                type="button"
                disabled={exportingPdf || deletingAccount}
                onClick={onExportPdf}
              >
                Exportar PDF
              </AppButton>
            </ActionBar>
          </AppCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-account-subcard"
            layout="dashboard-kpi"
            intent="destructive"
            title={
              <Typography variant="subtitle1" fontWeight={700} color="error.main">
                Excluir conta
              </Typography>
            }
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography color="text.secondary">
              A exclusão é definitiva e remove os dados pessoais após a confirmação.
            </Typography>

            <AppStack spacing={1}>
              <AppInput
                id="deletePassword"
                type="password"
                label="Digite sua senha"
                autoComplete="current-password"
                value={deletePwd}
                onChange={(event: ChangeEvent<HTMLInputElement>) => onDeletePwdChange(event.target.value)}
              />

              <AppButton
                id="deleteAccountBtn"
                action="destructive"
                type="button"
                disabled={deletingAccount}
                onClick={onDeleteAccount}
              >
                Excluir conta
              </AppButton>
            </AppStack>
          </AppCard>
        </Grid>
      </Grid>
    </SettingsSectionCard>
  );
}

