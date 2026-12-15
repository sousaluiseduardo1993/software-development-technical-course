import { AppButton, AppCard, AppStack, AppInput, EmptyState } from "@/shared/components";
import type { ChangeEvent, Dispatch, FormEvent, ReactElement, SetStateAction } from "react";
import { Chip, FormControl, FormHelperText, Grid, InputLabel, MenuItem, Select, Typography } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import { formatCurrency, formatDateTime, statusColor, statusLabel } from "@/features/admin/utils/adminFormatters";
import type {
  AdminUserDetailModel,
} from "@/types/models";
import type {
  AdminInvoiceStatus,
  AdminPlanLevel,
  AdminPlanStatus,
} from "@/types/models/admin";

type PlanForm = {
  level: AdminPlanLevel;
  cycle: string;
  status: AdminPlanStatus;
  reason: string;
};

type InvoiceForm = {
  id: string;
  status: AdminInvoiceStatus;
  reason: string;
};

type AdminBillingTabProps = {
  hasSelectedUser: boolean;
  selectedUser: AdminUserDetailModel | null;
  planForm: PlanForm;
  setPlanForm: Dispatch<SetStateAction<PlanForm>>;
  invoiceForm: InvoiceForm;
  setInvoiceForm: Dispatch<SetStateAction<InvoiceForm>>;
  onSubmitPlan: (event: Pick<FormEvent, "preventDefault">) => void | Promise<void>;
  onSubmitInvoice: (event: Pick<FormEvent, "preventDefault">) => void | Promise<void>;
  refreshing: boolean;
};

export function AdminBillingTab({
  hasSelectedUser,
  selectedUser,
  planForm,
  setPlanForm,
  invoiceForm,
  setInvoiceForm,
  onSubmitPlan,
  onSubmitInvoice,
  refreshing,
}: AdminBillingTabProps): ReactElement {
  const handlePlanLevelChange = (event: SelectChangeEvent<string>): void => {
    setPlanForm((current) => ({ ...current, level: event.target.value as AdminPlanLevel }));
  };

  const handlePlanCycleChange = (event: SelectChangeEvent<string>): void => {
    setPlanForm((current) => ({ ...current, cycle: event.target.value }));
  };

  const handlePlanStatusChange = (event: SelectChangeEvent<string>): void => {
    setPlanForm((current) => ({ ...current, status: event.target.value as AdminPlanStatus }));
  };

  const handlePlanReasonChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setPlanForm((current) => ({ ...current, reason: event.target.value }));
  };

  const handleInvoiceIdChange = (event: SelectChangeEvent<string>): void => {
    const id = event.target.value;
    const invoice = selectedUser?.invoices.find((item) => String(item.id) === id);
    setInvoiceForm((current) => ({ ...current, id, status: (invoice?.status || "pending") as AdminInvoiceStatus }));
  };

  const handleInvoiceStatusChange = (event: SelectChangeEvent<string>): void => {
    setInvoiceForm((current) => ({ ...current, status: event.target.value as AdminInvoiceStatus }));
  };

  const handleInvoiceReasonChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setInvoiceForm((current) => ({ ...current, reason: event.target.value }));
  };

  const invoices = selectedUser?.invoices || [];
  const selectedInvoice = invoices.find((invoice) => String(invoice.id) === invoiceForm.id) || null;
  const invoiceReasonLength = invoiceForm.reason.trim().length;
  const invoiceStatusChanged = Boolean(
    selectedInvoice && String(selectedInvoice.status) !== String(invoiceForm.status)
  );
  const invoiceDisabledReason = !selectedInvoice
    ? "Selecione uma fatura para continuar."
    : invoiceReasonLength < 8
      ? `Informe um motivo com pelo menos 8 caracteres (${invoiceReasonLength}/8).`
      : !invoiceStatusChanged
        ? "Escolha um status diferente do status atual da fatura."
        : "";

  return (
    <Grid container spacing={2}>
      {hasSelectedUser && selectedUser ? (
        <>
          <Grid size={{ xs: 12, md: 4 }}><AppCard title="Plano atual" layout="dashboard-kpi"><Typography variant="h5">{selectedUser.plan.level}</Typography><Chip className="dashboard-admin-plan-status-chip" size="small" variant="filled" color={statusColor(selectedUser.plan.status)} label={statusLabel(selectedUser.plan.status)} /></AppCard></Grid>
          <Grid size={{ xs: 12, md: 4 }}><AppCard title="Total pago" layout="dashboard-kpi"><Typography variant="h5">{formatCurrency(selectedUser.totalPaidCents)}</Typography><Typography color="text.secondary">{selectedUser.paymentMask || "Sem método cadastrado"}</Typography></AppCard></Grid>
          <Grid size={{ xs: 12, md: 4 }}><AppCard title="Uso da quota" layout="dashboard-kpi"><Typography variant="h5">{selectedUser.plan.usagePercent ?? 0}%</Typography><Typography color="text.secondary">Uso agregado do plano</Typography></AppCard></Grid>
          <Grid size={{ xs: 12 }}><AppCard title="Faturas recentes" layout="dashboard-panel"><AppStack spacing={1}>{selectedUser.invoices.map((invoice) => <AppStack key={String(invoice.id)} direction="row" justifyContent="space-between"><Typography>#{invoice.id} · {formatDateTime(invoice.date)} · {formatCurrency(invoice.amountCents, invoice.currency)}</Typography><Chip size="small" color={statusColor(invoice.status)} label={statusLabel(invoice.status)} /></AppStack>)}{!selectedUser.invoices.length ? <Typography color="text.secondary">Nenhuma fatura registrada.</Typography> : null}</AppStack></AppCard></Grid>
        </>
      ) : null}
      <Grid size={{ xs: 12, lg: 6 }}>
        <AppCard className="dashboard-admin-section-card" title="Ajuste de plano" layout="dashboard-panel">
          {!hasSelectedUser ? (
            <EmptyState
              title="Selecione um usuário"
              description="Escolha uma conta para ajustar o plano."
              density="compact"
              surface="card"
            />
          ) : (
            <AppStack component="form" spacing={1} onSubmit={onSubmitPlan}>
              <FormControl>
                <InputLabel id="planLevel">Nível</InputLabel>
                <Select labelId="planLevel" label="Nível" value={planForm.level} onChange={handlePlanLevelChange}>
                  <MenuItem value="free">Free</MenuItem>
                  <MenuItem value="trial">Trial</MenuItem>
                  <MenuItem value="pro">Pro</MenuItem>
                </Select>
              </FormControl>

              <FormControl>
                <InputLabel id="planCycle">Ciclo</InputLabel>
                <Select labelId="planCycle" label="Ciclo" value={planForm.cycle} onChange={handlePlanCycleChange}>
                  <MenuItem value="monthly">Mensal</MenuItem>
                  <MenuItem value="yearly">Anual</MenuItem>
                </Select>
              </FormControl>

              <FormControl>
                <InputLabel id="planStatus">Status</InputLabel>
                <Select
                  labelId="planStatus"
                  label="Status"
                  value={planForm.status}
                  onChange={handlePlanStatusChange}
                >
                  <MenuItem value="active">Ativo</MenuItem>
                  <MenuItem value="past_due">Inadimplente</MenuItem>
                  <MenuItem value="canceled">Cancelado</MenuItem>
                </Select>
              </FormControl>

              <AppInput label="Motivo" value={planForm.reason} onChange={handlePlanReasonChange} helperText="Obrigatório, mínimo de 8 caracteres" />
              <AppButton type="submit" action="primary" disabled={refreshing || planForm.reason.trim().length < 8}>
                Atualizar plano
              </AppButton>
            </AppStack>
          )}
        </AppCard>
      </Grid>

      <Grid size={{ xs: 12, lg: 6 }}>
        <AppCard className="dashboard-admin-section-card" title="Ajuste de status de fatura" layout="dashboard-panel">
          {!hasSelectedUser ? (
            <EmptyState
              title="Selecione um usuário"
              description="Escolha uma conta para ajustar uma fatura."
              density="compact"
              surface="card"
            />
          ) : !invoices.length ? (
            <EmptyState
              title="Este usuário não possui faturas para atualizar"
              description="O ajuste de status fica disponível somente quando já existe uma fatura vinculada à conta."
              density="compact"
              surface="card"
            />
          ) : (
            <AppStack component="form" spacing={1} onSubmit={onSubmitInvoice}>
              <FormControl error={!selectedInvoice}>
                <InputLabel id="invoiceId">Fatura</InputLabel>
                <Select labelId="invoiceId" label="Fatura" value={invoiceForm.id} onChange={handleInvoiceIdChange}>
                  {invoices.map((invoice) => (
                    <MenuItem key={invoice.id} value={String(invoice.id)}>
                      #{invoice.id} - {formatCurrency(invoice.amountCents, invoice.currency)} - {statusLabel(invoice.status)}
                    </MenuItem>
                  ))}
                </Select>
                {!selectedInvoice ? <FormHelperText>Selecione uma fatura válida.</FormHelperText> : null}
              </FormControl>

              <FormControl>
                <InputLabel id="invoiceStatus">Status</InputLabel>
                <Select
                  labelId="invoiceStatus"
                  label="Status"
                  value={invoiceForm.status}
                  onChange={handleInvoiceStatusChange}
                >
                  <MenuItem value="paid">Pago</MenuItem>
                  <MenuItem value="pending">Pendente</MenuItem>
                  <MenuItem value="trial">Trial</MenuItem>
                  <MenuItem value="canceled">Cancelado</MenuItem>
                </Select>
              </FormControl>

              <AppInput
                label="Motivo"
                value={invoiceForm.reason}
                onChange={handleInvoiceReasonChange}
                error={invoiceReasonLength > 0 && invoiceReasonLength < 8}
                helperText="Obrigatório, mínimo de 8 caracteres"
              />
              {invoiceDisabledReason ? (
                <Typography variant="caption" color="text.secondary">
                  {invoiceDisabledReason}
                </Typography>
              ) : null}
              <AppButton
                type="submit"
                action="primary"
                disabled={refreshing || Boolean(invoiceDisabledReason)}
              >
                Atualizar fatura
              </AppButton>
            </AppStack>
          )}
        </AppCard>
      </Grid>
    </Grid>
  );
}

