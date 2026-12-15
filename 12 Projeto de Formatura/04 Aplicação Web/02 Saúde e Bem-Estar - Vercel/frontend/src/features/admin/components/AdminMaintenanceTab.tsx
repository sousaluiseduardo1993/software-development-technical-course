import { useMemo, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import { FormControl, Grid, InputLabel, MenuItem, Select, Typography } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import { ActionBar, AppAlert, AppButton, AppCard, AppInput, AppStack, ConfirmDialog, EmptyState, LoadingState } from "@/shared/components";
import type {
  AdminDiagnosticModel,
  AdminUserDetailModel,
} from "@/types/models";
import type { AdminMaintenancePreflightModel } from "@/types/models/admin";
import type { AdminMaintenanceInput, AdminMaintenanceScope } from "@/types/ui";
import type { Identifier } from "@/types/global";

type MaintenanceEndpoint = "markNotifications" | "deleteNotifications" | "deleteLogins" | "deleteSessions" | "cleanData";

const ACTIONS = [
  { value: "notificacoes_marcar_lidas", label: "Marcar todas as notificações como lidas", endpoint: "markNotifications", destructive: false },
  { value: "notificacoes_excluir_lidas", label: "Excluir notificações lidas", endpoint: "deleteNotifications", destructive: true },
  { value: "sessoes_excluir_revogadas", label: "Excluir sessões revogadas antigas", endpoint: "deleteSessions", destructive: true },
  { value: "logins_excluir", label: "Limpar histórico de login", endpoint: "deleteLogins", destructive: true },
  { value: "habitos_desativar", label: "Desativar hábitos antigos", endpoint: "cleanData", destructive: false },
  { value: "habitos_excluir_inativos", label: "Excluir hábitos inativos antigos", endpoint: "cleanData", destructive: true },
  { value: "dados_excluir_periodo", label: "Limpar dados por período", endpoint: "cleanData", destructive: true },
] as const;

type AdminMaintenanceTabProps = {
  selectedUserId: Identifier | null;
  selectedUser: AdminUserDetailModel | null;
  diagnostic: AdminDiagnosticModel | null;
  refreshing: boolean;
  states: { diagnostic: { loading: boolean; error: string }; action: { loading: boolean; error: string } };
  maintenancePreflight: (id: Identifier, scope: AdminMaintenanceScope) => Promise<AdminMaintenancePreflightModel>;
  executeMaintenance: (id: Identifier, payload: AdminMaintenanceInput, endpoint: MaintenanceEndpoint) => Promise<unknown>;
  runCritical: (action: () => Promise<unknown>, successMessage?: string) => Promise<unknown>;
};

export function AdminMaintenanceTab({ selectedUserId, selectedUser, diagnostic, refreshing, states, maintenancePreflight, executeMaintenance, runCritical }: AdminMaintenanceTabProps): ReactElement {
  const [action, setAction] = useState<string>(ACTIONS[0].value);
  const [module, setModule] = useState("treinos");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");
  const [preview, setPreview] = useState<AdminMaintenancePreflightModel | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const config = useMemo(() => ACTIONS.find((item) => item.value === action) || ACTIONS[0], [action]);
  const needsEndDate = ["sessoes_excluir_revogadas", "logins_excluir", "habitos_desativar", "habitos_excluir_inativos"].includes(action);
  const needsPeriod = action === "dados_excluir_periodo";
  const scope: AdminMaintenanceScope = { action, ...(needsPeriod ? { module } : {}), ...(startDate ? { startDate } : {}), ...(endDate ? { endDate } : {}) };
  const datesValid = (!needsEndDate || Boolean(endDate)) && (!needsPeriod || Boolean(startDate && endDate));

  if (selectedUserId == null || !selectedUser) {
    return <AppCard title="Manutenção" layout="dashboard-panel"><EmptyState title="Selecione um usuário" description="Escolha uma conta antes de consultar ou limpar dados acumulados." density="compact" surface="card" /></AppCard>;
  }

  const handlePreview = async () => {
    const result = await maintenancePreflight(selectedUserId, scope);
    setPreview(result);
    setConfirmation("");
    setConfirmEmail("");
  };

  const handleExecute = async () => {
    if (!preview) return;
    const payload: AdminMaintenanceInput = {
      ...scope,
      reason,
      expectedCount: Number(preview.total_afetado || 0),
      ...(config.destructive ? { confirmation, confirmEmail } : {}),
    };
    const result = await runCritical(
      () => executeMaintenance(selectedUserId, payload, config.endpoint),
      "Manutenção executada com sucesso."
    );
    if (result !== null) {
      setPreview(null);
      setReason("");
      setConfirmOpen(false);
    }
  };

  const clearPreview = (): void => setPreview(null);
  const handleActionChange = (event: SelectChangeEvent<string>): void => {
    setAction(event.target.value);
    clearPreview();
  };
  const handleModuleChange = (event: SelectChangeEvent<string>): void => {
    setModule(event.target.value);
    clearPreview();
  };
  const handleStartDateChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setStartDate(event.target.value);
    clearPreview();
  };
  const handleEndDateChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setEndDate(event.target.value);
    clearPreview();
  };
  const handleReasonChange = (event: ChangeEvent<HTMLInputElement>): void => setReason(event.target.value);
  const handleConfirmationChange = (event: ChangeEvent<HTMLInputElement>): void => setConfirmation(event.target.value);
  const handleConfirmEmailChange = (event: ChangeEvent<HTMLInputElement>): void => setConfirmEmail(event.target.value);
  const handleOpenConfirmation = (): void => setConfirmOpen(true);
  const handleCloseConfirmation = (): void => setConfirmOpen(false);

  return (
    <AppStack spacing={2}>
      <Grid container spacing={2}>
        {states.diagnostic.loading ? <Grid size={{ xs: 12 }}><LoadingState label="Carregando diagnóstico..." surface="card" /></Grid> : null}
        <Grid size={{ xs: 6, md: 3 }}><AppCard title="Notificações" layout="dashboard-kpi"><Typography variant="h5">{diagnostic?.notifications.total ?? 0}</Typography><Typography color="text.secondary">{diagnostic?.notifications.unread ?? 0} não lidas</Typography></AppCard></Grid>
        <Grid size={{ xs: 6, md: 3 }}><AppCard title="Sessões" layout="dashboard-kpi"><Typography variant="h5">{diagnostic?.sessions.active ?? 0}</Typography><Typography color="text.secondary">{diagnostic?.sessions.revoked ?? 0} revogadas</Typography></AppCard></Grid>
        <Grid size={{ xs: 6, md: 3 }}><AppCard title="Hábitos" layout="dashboard-kpi"><Typography variant="h5">{diagnostic?.habits.active ?? 0}</Typography><Typography color="text.secondary">{diagnostic?.habits.inactive ?? 0} inativos</Typography></AppCard></Grid>
        <Grid size={{ xs: 6, md: 3 }}><AppCard title="Dados" layout="dashboard-kpi"><Typography variant="h5">{(diagnostic?.workouts ?? 0) + (diagnostic?.meals ?? 0)}</Typography><Typography color="text.secondary">treinos + refeições</Typography></AppCard></Grid>
      </Grid>

      <AppCard title={`Manutenção de ${selectedUser.profile?.name || selectedUser.profile?.email}`} subtitle="A prévia é obrigatória e nenhuma fatura será apagada." layout="dashboard-panel">
        <AppStack spacing={2}>
          {states.action.error ? <AppAlert severity="error">{states.action.error}</AppAlert> : null}
          <FormControl fullWidth><InputLabel id="maintenanceAction">Ação</InputLabel><Select labelId="maintenanceAction" label="Ação" value={action} onChange={handleActionChange}>
            {ACTIONS.map((item) => <MenuItem key={item.value} value={item.value}>{item.label}</MenuItem>)}
          </Select></FormControl>
          {needsPeriod ? <FormControl fullWidth><InputLabel id="maintenanceModule">Módulo</InputLabel><Select labelId="maintenanceModule" label="Módulo" value={module} onChange={handleModuleChange}><MenuItem value="treinos">Treinos</MenuItem><MenuItem value="refeicoes">Refeições</MenuItem><MenuItem value="hidratacao">Hidratação</MenuItem><MenuItem value="agenda">Agenda</MenuItem></Select></FormControl> : null}
          {needsPeriod ? <AppInput type="date" label="Data inicial" InputLabelProps={{ shrink: true }} value={startDate} onChange={handleStartDateChange} /> : null}
          {(needsPeriod || needsEndDate || action === "notificacoes_excluir_lidas") ? <AppInput type="date" label="Até" InputLabelProps={{ shrink: true }} value={endDate} onChange={handleEndDateChange} helperText={action === "notificacoes_excluir_lidas" ? "Opcional; vazio inclui todas as notificações lidas." : "Obrigatório"} /> : null}
          <AppInput label="Motivo" value={reason} onChange={handleReasonChange} helperText="Obrigatório, mínimo de 8 caracteres" />
          <ActionBar layout="inline"><AppButton action="secondary" onClick={handlePreview} disabled={!datesValid || reason.trim().length < 8 || states.action.loading}>Calcular prévia</AppButton></ActionBar>

          {preview ? <AppAlert severity={config.destructive ? "warning" : "info"}>A ação afetará {preview.total_afetado || 0} registro(s). {JSON.stringify(preview.detalhes || {})}</AppAlert> : null}
          {preview && config.destructive ? <><AppInput label="Digite LIMPAR" value={confirmation} onChange={handleConfirmationChange} /><AppInput label="Confirme o e-mail do usuário" value={confirmEmail} onChange={handleConfirmEmailChange} /></> : null}
          {preview ? <AppButton action={config.destructive ? "destructive" : "primary"} onClick={handleOpenConfirmation} disabled={refreshing || reason.trim().length < 8 || (config.destructive && (confirmation !== "LIMPAR" || confirmEmail.trim().toLowerCase() !== String(selectedUser.profile?.email || "").toLowerCase()))}>Executar ação</AppButton> : null}
        </AppStack>
      </AppCard>

      <ConfirmDialog open={confirmOpen} onClose={handleCloseConfirmation} onConfirm={handleExecute} title="Confirmar manutenção" description={`Confirme a ação sobre ${preview?.total_afetado || 0} registro(s) de ${selectedUser.profile?.email}.`} confirmText="Executar manutenção" destructive={config.destructive} busy={states.action.loading} />
    </AppStack>
  );
}
