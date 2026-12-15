import type { ReactElement } from "react";
import { useMemo } from "react";
import { Grid, Typography } from "@/shared/ui/mui";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import {
  ActionBar,
  AppAlert,
  AppButton,
  AppCard,
  AppStack,
  ResponsiveTable,
  SettingsSectionCard,
} from "@/shared/components";
import { formatDate } from "@/shared/utils/date";
import type { Identifier } from "@/types/global";
import type { PlanBillingSectionProps } from "@/features/account/types/accountPage.types";
import { getRuntimeConfig } from "@/services/config/runtime";

type InvoiceRow = {
  id: Identifier;
  date: string;
  amount: string;
  status: string;
};

export function PlanBillingSection({
  section,
  account,
  planStatus,
  upgradingPlan,
  cancellingPlan,
  clearingInvoiceHistory,
  downloadingInvoiceId,
  onUpgradePlan,
  onCancelPlan,
  onClearInvoiceHistory,
  onDownloadInvoice,
}: PlanBillingSectionProps): ReactElement {
  const billingMode = getRuntimeConfig().billingMode;
  const billingDisabled = billingMode === "disabled";
  const paymentMask =
    account?.billing?.paymentMethod?.mask ||
    account?.billing?.paymentMethod?.mascara ||
    "Não cadastrado";
  const invoices = useMemo(() => account?.billing?.invoices || [], [account?.billing?.invoices]);

  const invoiceRows = useMemo<InvoiceRow[]>(
    () =>
      invoices.map((invoice) => ({
        id: invoice.id,
        date: invoice.date || "",
        amount: invoice.amount || "-",
        status: invoice.status || "-",
      })),
    [invoices]
  );

  const invoiceColumns = useMemo<GridColDef<InvoiceRow>[]>(
    () => [
      {
        field: "date",
        headerName: "Data",
        flex: 0.8,
        minWidth: 130,
        renderCell: ({ row }) => (row.date ? formatDate(row.date) : "-"),
      },
      { field: "amount", headerName: "Valor", flex: 0.8, minWidth: 120 },
      { field: "status", headerName: "Status", flex: 0.8, minWidth: 120 },
      {
        field: "actions",
        headerName: "Ação",
        sortable: false,
        filterable: false,
        minWidth: 130,
        flex: 0.7,
        renderCell: ({ row }) => (
          <AppButton
            type="button"
            action="quiet"
            disabled={clearingInvoiceHistory || downloadingInvoiceId === String(row.id)}
            data-invoice={String(row.id)}
            onClick={() => onDownloadInvoice(row.id)}
          >
            Baixar
          </AppButton>
        ),
      },
    ],
    [clearingInvoiceHistory, downloadingInvoiceId, onDownloadInvoice]
  );

  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--billing"
      subtitle="Visualize situação do plano, meios de pagamento e histórico de faturas."
      contentClassName="dashboard-card-content dashboard-card-content--compact"
    >
      <AppAlert severity={billingDisabled ? "info" : "warning"}>
        {billingDisabled
          ? "Cobrança desabilitada: nenhum pagamento ou alteração de cartão é processado."
          : "Modo acadêmico: upgrades, cancelamentos e faturas são apenas simulações; não há cobrança real."}
      </AppAlert>
      <Grid container spacing={{ xs: 1.25, md: 1.5 }} className="dashboard-account-split-grid">
        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-account-subcard"
            layout="dashboard-kpi"
            title="Plano atual"
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography id="planStatusInline" color="text.secondary">
              {planStatus}
            </Typography>
            <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
              <AppButton
                id="accountUpgradeBtn"
                action="primary"
                type="button"
                disabled={billingDisabled || upgradingPlan || cancellingPlan}
                onClick={onUpgradePlan}
              >
                {billingDisabled ? "Indisponível" : "Simular upgrade"}
              </AppButton>
              <AppButton
                id="accountCancelBtn"
                action="destructive"
                type="button"
                disabled={billingDisabled || upgradingPlan || cancellingPlan}
                onClick={onCancelPlan}
              >
                {billingDisabled ? "Indisponível" : "Simular cancelamento"}
              </AppButton>
            </ActionBar>
          </AppCard>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppCard
            className="dashboard-account-subcard"
            layout="dashboard-kpi"
            title="Método de pagamento"
            contentClassName="dashboard-card-content dashboard-card-content--compact"
          >
            <Typography id="paymentMethod">{paymentMask}</Typography>
            <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
              <AppButton id="updatePaymentBtn" action="secondary" type="button" disabled>
                Sem provedor de pagamento
              </AppButton>
              <AppButton id="removePaymentBtn" action="destructive" type="button" disabled>
                Remover
              </AppButton>
            </ActionBar>
          </AppCard>
        </Grid>
      </Grid>

      <AppCard
        className="dashboard-account-subcard"
        title="Faturas"
        layout="dashboard-panel"
        contentClassName="dashboard-card-content dashboard-card-content--compact"
      >
        <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
          <AppButton
            id="clearInvoiceHistoryBtn"
            action="destructive"
            type="button"
            disabled={!invoices.length || clearingInvoiceHistory}
            onClick={onClearInvoiceHistory}
          >
            Limpar histórico
          </AppButton>
        </ActionBar>
        <ResponsiveTable<InvoiceRow>
          id="accountInvoiceTable"
          rows={invoiceRows}
          columns={invoiceColumns}
          loading={false}
          error=""
          selectionEnabled={false}
          preferenceKey="account_invoices"
          loadingMessage="Carregando faturas..."
          emptyMessage="Sem faturas disponíveis."
          stateSurface="card"
          renderMobileCard={({ row }) => (
            <AppStack spacing={0.75} className="dashboard-list-item dashboard-account-item-card">
              <Typography variant="body2" color="text.secondary">
                Data: {row.date ? formatDate(row.date) : "-"}
              </Typography>
              <Typography variant="body2">Valor: {row.amount || "-"}</Typography>
              <Typography variant="body2">Status: {row.status || "-"}</Typography>
              <AppButton
                type="button"
                action="quiet"
                className="dashboard-account-inline-link"
                disabled={clearingInvoiceHistory || downloadingInvoiceId === String(row.id)}
                onClick={() => onDownloadInvoice(row.id)}
              >
                Baixar fatura
              </AppButton>
            </AppStack>
          )}
        />
      </AppCard>
    </SettingsSectionCard>
  );
}

