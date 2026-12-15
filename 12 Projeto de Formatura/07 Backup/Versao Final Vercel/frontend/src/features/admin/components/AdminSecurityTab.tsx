import { useMemo, useState } from "react";
import type { ChangeEvent, Dispatch, ReactElement, SetStateAction } from "react";
import { Chip, Grid } from "@/shared/ui/mui";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import { ActionBar, AppButton, AppCard, AppInput, AppStack, ConfirmDialog, EmptyState, InformativeMobileCard, LoadingState, ResponsiveTable } from "@/shared/components";
import { formatDateTime } from "@/features/admin/utils/adminFormatters";
import type { AdminLoginAuditModel, AdminSessionModel, AdminUserDetailModel } from "@/types/models";

type AdminSecurityTabProps = {
  hasSelectedUser: boolean;
  selectedUser: AdminUserDetailModel | null;
  refreshing: boolean;
  states: { detail: { loading: boolean; error: string } };
  criticalReason: string;
  setCriticalReason: Dispatch<SetStateAction<string>>;
  onRevokeSessions: () => void | Promise<void>;
  setTab: (tab: string) => void;
};

export function AdminSecurityTab({ hasSelectedUser, selectedUser, refreshing, states, criticalReason, setCriticalReason, onRevokeSessions, setTab }: AdminSecurityTabProps): ReactElement {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const handleCriticalReasonChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setCriticalReason(event.target.value);
  };
  const sessions = selectedUser?.sessions || [];
  const loginAudit = selectedUser?.loginAudit || [];
  const sessionColumns = useMemo<GridColDef<AdminSessionModel>[]>(() => [
    { field: "device", headerName: "Dispositivo", minWidth: 150, flex: 1 },
    { field: "browser", headerName: "Navegador", minWidth: 130, flex: 1 },
    { field: "ip", headerName: "IP", minWidth: 130 },
    { field: "lastActive", headerName: "Último acesso", minWidth: 170, renderCell: ({ row }) => formatDateTime(row.lastActive) },
    { field: "revokedAt", headerName: "Status", minWidth: 120, renderCell: ({ row }) => <Chip size="small" color={row.revokedAt ? "default" : "success"} label={row.revokedAt ? "Revogada" : "Ativa"} /> },
    { field: "revokeReason", headerName: "Motivo", minWidth: 180, flex: 1 },
  ], []);
  const loginColumns = useMemo<GridColDef<AdminLoginAuditModel>[]>(() => [
    { field: "date", headerName: "Data", minWidth: 170, renderCell: ({ row }) => formatDateTime(row.date) },
    { field: "status", headerName: "Status", minWidth: 110, renderCell: ({ row }) => <Chip size="small" color={row.status === "OK" ? "success" : "warning"} label={row.status} /> },
    { field: "device", headerName: "Dispositivo", minWidth: 150, flex: 1 },
    { field: "browser", headerName: "Navegador", minWidth: 130 },
    { field: "ip", headerName: "IP", minWidth: 130 },
    { field: "location", headerName: "Localização", minWidth: 160 },
  ], []);

  if (!hasSelectedUser || !selectedUser) {
    return <AppCard title="Segurança" layout="dashboard-panel">{states.detail.loading ? <LoadingState label="Carregando segurança..." /> : <EmptyState title="Selecione um usuário" description="Escolha uma conta na área de usuários para visualizar sessões e logins." density="compact" surface="card" />}</AppCard>;
  }

  return (
    <AppStack spacing={2}>
      <ActionBar layout="inline">
        <AppInput label="Motivo para revogação" value={criticalReason} onChange={handleCriticalReasonChange} helperText="Mínimo de 8 caracteres" />
        <AppButton action="destructive" disabled={refreshing || criticalReason.trim().length < 8} onClick={() => setConfirmOpen(true)}>Revogar todas as sessões</AppButton>
        <AppButton action="secondary" onClick={() => setTab("maintenance")}>Limpar históricos</AppButton>
      </ActionBar>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <AppCard title={`Sessões (${sessions.length})`} layout="dashboard-panel">
            <ResponsiveTable<AdminSessionModel> id="adminSecuritySessions" rows={sessions} columns={sessionColumns} loading={states.detail.loading} error={states.detail.error} selectionMode="none" emptyMessage="Sem sessões registradas." renderMobileCard={({ row }) => <InformativeMobileCard title={`${row.device} · ${row.browser}`} subtitle={`${row.ip} · ${formatDateTime(row.lastActive)}`} meta={row.revokedAt ? `Revogada: ${row.revokeReason || "sem motivo"}` : "Ativa"} />} />
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <AppCard title={`Auditoria de login (${loginAudit.length})`} layout="dashboard-panel">
            <ResponsiveTable<AdminLoginAuditModel> id="adminLoginAudit" rows={loginAudit} columns={loginColumns} loading={states.detail.loading} error={states.detail.error} selectionMode="none" emptyMessage="Sem eventos de login." renderMobileCard={({ row }) => <InformativeMobileCard title={`${row.status} · ${row.device}`} subtitle={`${row.ip} · ${formatDateTime(row.date)}`} meta={row.location} />} />
          </AppCard>
        </Grid>
      </Grid>
      <ConfirmDialog open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={async () => { await onRevokeSessions(); setConfirmOpen(false); }} title="Revogar todas as sessões" description="Todas as sessões ativas do usuário serão encerradas." confirmText="Revogar sessões" destructive busy={refreshing} />
    </AppStack>
  );
}
