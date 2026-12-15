import type { ChangeEvent, Dispatch, FormEvent, ReactElement, SetStateAction } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Checkbox, FormControl, FormControlLabel, InputLabel, MenuItem, Select, Typography } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import {
  ActionBar,
  AppButton,
  AppCard,
  EmptyState,
  LoadingState,
  AppInput,
  AppStack,
  ConfirmDialog,
  FilterBar,
  ResponsiveTable,
  SelectableMobileRowCard,
} from "@/shared/components";
import { useConfirmableAction } from "@/shared/hooks/useConfirmableAction";
import {
  buildCriticalConfirmRequest,
  runCriticalAction,
  type AdminCriticalActionKey,
} from "@/features/admin/utils/adminCriticalActions";
import { formatCurrency, formatDateTime, statusLabel } from "@/features/admin/utils/adminFormatters";
import {
  buildAdminUserColumns,
  buildAdminUserRows,
  type UserRow,
} from "@/features/admin/components/adminUsersTab.table";
import type { Identifier } from "@/types/global";
import type { AdminDiagnosticModel, AdminUserDetailModel, AdminUserListItemModel } from "@/types/models";
import type { AdminUsersFilters } from "@/types/ui";
import { styled } from "@/shared/ui/mui/styles";

type AdminSelectedUser = AdminUserDetailModel;

const AdminFiltersCard = styled(AppCard)({
  flex: "1 1 62%",
  minWidth: 0,
});

const AdminDetailCard = styled(AppCard)({
  flex: "1 1 38%",
  minWidth: 0,
});

type AdminUsersTabProps = {
  inviteEmail: string;
  setInviteEmail: Dispatch<SetStateAction<string>>;
  inviteReason?: string;
  setInviteReason?: Dispatch<SetStateAction<string>>;
  onInviteAdmin: (event: Pick<FormEvent, "preventDefault">) => void | Promise<void>;
  filters: AdminUsersFilters;
  updateFilters: (partial: Partial<AdminUsersFilters>) => void;
  users: AdminUserListItemModel[];
  usersTotal: number;
  selectedUserId: Identifier | null;
  setSelectedUserId: (id: Identifier | null) => void;
  selectedUser: AdminSelectedUser | null;
  diagnostic?: AdminDiagnosticModel | null;
  selectedRole: string;
  selectedStatus: string;
  selectedEmail: string;
  criticalReason: string;
  setCriticalReason: Dispatch<SetStateAction<string>>;
  onToggleRole: () => void | Promise<void>;
  onToggleStatus: () => void | Promise<void>;
  onRevokeSessions: () => void | Promise<void>;
  onResetPassword: () => void | Promise<void>;
  onRestore: () => void | Promise<void>;
  onOpenDeleteDialog: () => void;
  refreshing: boolean;
  states?: {
    users: { loading: boolean; fetching: boolean; error: string };
    detail: { loading: boolean; fetching: boolean; error: string };
  };
  reloadUsers?: () => void | Promise<unknown>;
  currentUserId?: Identifier;
};

export function AdminUsersTab({
  inviteEmail,
  setInviteEmail,
  inviteReason = "",
  setInviteReason = () => undefined,
  onInviteAdmin,
  filters,
  updateFilters,
  users,
  usersTotal,
  selectedUserId,
  setSelectedUserId,
  selectedUser,
  diagnostic = null,
  selectedRole,
  selectedStatus,
  selectedEmail,
  criticalReason,
  setCriticalReason,
  onToggleRole,
  onToggleStatus,
  onRevokeSessions,
  onResetPassword,
  onRestore,
  onOpenDeleteDialog,
  refreshing,
  states = {
    users: { loading: false, fetching: false, error: "" },
    detail: { loading: false, fetching: false, error: "" },
  },
  reloadUsers = () => undefined,
  currentUserId,
}: AdminUsersTabProps): ReactElement {
  const [searchText, setSearchText] = useState(filters.term);

  useEffect(() => setSearchText(filters.term), [filters.term]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchText !== filters.term) updateFilters({ term: searchText });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [filters.term, searchText, updateFilters]);

  const handleInviteEmailChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setInviteEmail(event.target.value);
  }, [setInviteEmail]);

  const handleTermFilterChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchText(event.target.value);
  }, []);

  const handleInviteReasonChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setInviteReason(event.target.value);
  }, [setInviteReason]);

  const handleClearFilters = useCallback((): void => {
    setSearchText("");
    updateFilters({ page: 1, term: "", role: "", planStatus: "", accountStatus: "", includeDeleted: false });
  }, [updateFilters]);

  const handleRoleFilterChange = useCallback((event: SelectChangeEvent<string>): void => {
    updateFilters({ role: event.target.value });
  }, [updateFilters]);

  const handlePlanStatusFilterChange = useCallback((event: SelectChangeEvent<string>): void => {
    updateFilters({ planStatus: event.target.value });
  }, [updateFilters]);

  const handleAccountStatusFilterChange = useCallback((event: SelectChangeEvent<string>): void => {
    updateFilters({ accountStatus: event.target.value });
  }, [updateFilters]);

  const handleIncludeDeletedChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    updateFilters({ includeDeleted: event.target.checked });
  }, [updateFilters]);

  const handleCriticalReasonChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setCriticalReason(event.target.value);
  }, [setCriticalReason]);

  const criticalConfirm = useConfirmableAction<AdminCriticalActionKey>({
    title: "Confirmar ação crítica",
    confirmText: "Confirmar",
  });

  const userRows = useMemo<UserRow[]>(() => buildAdminUserRows(users || []), [users]);
  const userColumns = useMemo(() => buildAdminUserColumns(), []);

  const onRequestCriticalConfirm = useCallback((actionKey: AdminCriticalActionKey): void => {
    if (!selectedUser) return;
    const request = buildCriticalConfirmRequest(actionKey, { selectedRole, selectedStatus });
    if (!request) return;
    criticalConfirm.requestConfirm(request);
  }, [criticalConfirm, selectedRole, selectedStatus, selectedUser]);

  const onConfirmCriticalAction = useCallback(async (): Promise<void> => {
    await criticalConfirm.confirm((actionKey) => {
      if (!actionKey) return undefined;
      return runCriticalAction(actionKey, {
        onToggleRole,
        onToggleStatus,
        onRevokeSessions,
        onResetPassword,
        onRestore,
      });
    });
  }, [criticalConfirm, onRestore, onRevokeSessions, onResetPassword, onToggleRole, onToggleStatus]);

  return (
    <AppStack spacing={2} className="dashboard-admin-users-layout">
      <AppCard className="dashboard-admin-section-card" title="Promover administrador" layout="dashboard-panel">
        <FilterBar
          component="form"
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          onSubmit={onInviteAdmin}
          layout="inline"
        >
          <AppInput label="E-mail" type="email" value={inviteEmail} onChange={handleInviteEmailChange} fullWidth />
          <AppInput label="Motivo" value={inviteReason} onChange={handleInviteReasonChange} helperText="Mínimo de 8 caracteres" fullWidth />
          <AppButton type="submit" action="primary" disabled={refreshing || inviteReason.trim().length < 8}>
            Promover
          </AppButton>
        </FilterBar>
      </AppCard>

      <AppStack direction={{ xs: "column", xl: "row" }} spacing={2} alignItems="stretch">
      <AdminFiltersCard
        className="dashboard-admin-section-card dashboard-admin-filters-card"
        title="Usuários e filtros"
        subtitle="Encontre contas, refine a lista e selecione um usuário para administrar."
        layout="dashboard-panel"
      >
        <FilterBar direction={{ xs: "column", md: "row" }} spacing={1} layout="inline">
          <AppInput label="Buscar por nome, e-mail ou ID" value={searchText} onChange={handleTermFilterChange} fullWidth />

          <FormControl fullWidth>
            <InputLabel id="roleFilter">Papel</InputLabel>
            <Select labelId="roleFilter" label="Papel" value={filters.role} onChange={handleRoleFilterChange}>
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="user">Usuário</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="planStatusFilter">Status plano</InputLabel>
            <Select
              labelId="planStatusFilter"
              label="Status plano"
              value={filters.planStatus}
              onChange={handlePlanStatusFilterChange}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="active">Ativo</MenuItem>
              <MenuItem value="past_due">Inadimplente</MenuItem>
              <MenuItem value="canceled">Cancelado</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel id="statusFilter">Status conta</InputLabel>
            <Select
              labelId="statusFilter"
              label="Status conta"
              value={filters.accountStatus}
              onChange={handleAccountStatusFilterChange}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="active">Ativa</MenuItem>
              <MenuItem value="blocked">Bloqueada</MenuItem>
              <MenuItem value="soft_deleted">Soft delete</MenuItem>
            </Select>
          </FormControl>
        </FilterBar>

        <AppStack>
          <FormControlLabel
            control={<Checkbox checked={Boolean(filters.includeDeleted)} onChange={handleIncludeDeletedChange} />}
            label="Incluir contas em soft delete"
          />
        </AppStack>

        <Typography variant="body2" color="text.secondary">
          {usersTotal === 1 ? "1 usuário encontrado" : `${usersTotal} usuários encontrados`}
        </Typography>

        <ActionBar layout="inline">
          <AppButton action="quiet" onClick={handleClearFilters}>Limpar filtros</AppButton>
          <AppButton action="secondary" onClick={reloadUsers} disabled={states.users.fetching}>Atualizar lista</AppButton>
        </ActionBar>

        <ResponsiveTable<UserRow, Identifier>
          id="adminUsersTable"
          rows={userRows}
          columns={userColumns}
          loading={states.users.loading || (states.users.fetching && !userRows.length)}
          processing={states.users.fetching && Boolean(userRows.length)}
          error={states.users.error}
          onRetry={reloadUsers}
          selectionMode="single"
          selectedIds={selectedUserId != null ? [selectedUserId] : []}
          onSelectedIdsChange={(ids) => setSelectedUserId(ids?.[0] || null)}
          serverPagination={{
            page: Math.max(0, filters.page - 1),
            pageSize: filters.limit,
            rowCount: usersTotal,
            onChange: ({ page, pageSize }) => updateFilters({ page: page + 1, limit: pageSize }),
          }}
          pageSizeOptions={[10, 25, 50, 100]}
          preferenceKey="admin_users"
          emptyMessage="Nenhum usuário encontrado para os filtros selecionados."
          loadingMessage="Carregando usuários..."
          renderMobileCard={({ row, selected, toggleSelect }) => (
            <SelectableMobileRowCard
              selected={selected}
              onToggleSelected={toggleSelect}
              selectOnCardClick
              selectionLabel={`Selecionar usuário ${row.name}`}
              title={row.name}
              subtitle={row.email}
              meta={`${row.role} - ${statusLabel(row.accountStatus)}`}
              actions={[{
                key: "details",
                label: "Ver detalhes",
                action: "quiet",
                onClick: () => setSelectedUserId(row.id),
              }]}
            />
          )}
        />
      </AdminFiltersCard>

      <AdminDetailCard
        className="dashboard-admin-section-card dashboard-admin-detail-card"
        title="Detalhes e ações críticas"
        subtitle="Revise os dados selecionados antes de executar qualquer alteração sensível."
        layout="dashboard-panel"
      >
        {selectedUserId != null && states.detail.loading ? (
          <LoadingState label="Carregando detalhes do usuário..." density="compact" surface="card" />
        ) : !selectedUser ? (
          <EmptyState
            title="Nenhum usuário selecionado"
            description="Selecione um usuário na lista para visualizar detalhes e operações disponíveis."
            density="compact"
            surface="card"
          />
        ) : (
          <AppStack spacing={1.25} className="dashboard-admin-user-detail">
            <Typography>
              <strong>Nome:</strong> {selectedUser.profile?.name}
            </Typography>
            <Typography>
              <strong>E-mail:</strong> {selectedUser.profile?.email}
            </Typography>
            <Typography>
              <strong>Papel:</strong> {selectedUser.profile?.role}
            </Typography>
            <Typography>
              <strong>Status:</strong> {statusLabel(selectedStatus)}
            </Typography>
            <Typography><strong>ID:</strong> {selectedUser.profile?.id}</Typography>
            <Typography><strong>Telefone:</strong> {selectedUser.profile?.phone || "-"}</Typography>
            <Typography><strong>Idioma / fuso:</strong> {selectedUser.profile?.lang} · {selectedUser.profile?.timezone}</Typography>
            <Typography><strong>E-mail pendente:</strong> {selectedUser.profile?.pendingEmail || "-"}</Typography>
            <Typography><strong>Motivo do status:</strong> {selectedUser.profile?.accountStatusReason || "-"}</Typography>
            <Typography>
              <strong>Soft delete em:</strong> {formatDateTime(selectedUser.profile?.softDeletedAt)}
            </Typography>
            <Typography>
              <strong>Purge agendado:</strong> {formatDateTime(selectedUser.profile?.purgeAt)}
            </Typography>
            <Typography variant="subtitle2">Plano e financeiro</Typography>
            <Typography><strong>Plano:</strong> {selectedUser.plan.level} · {statusLabel(selectedUser.plan.status)} · {selectedUser.plan.cycle}</Typography>
            <Typography><strong>Uso da quota:</strong> {selectedUser.plan.usagePercent ?? 0}%</Typography>
            <Typography variant="body2" color="text.secondary">
              {Object.entries(selectedUser.plan.quota || {}).map(([key, value]) => `${key}: ${selectedUser.plan.usage?.[key] || 0}/${value}`).join(" · ") || "Sem métricas de quota"}
            </Typography>
            <Typography><strong>Total pago:</strong> {formatCurrency(selectedUser.totalPaidCents, selectedUser.invoices[0]?.currency || "BRL")}</Typography>
            <Typography variant="subtitle2">Diagnóstico operacional</Typography>
            <Typography><strong>Notificações:</strong> {diagnostic?.notifications.total ?? 0} ({diagnostic?.notifications.unread ?? 0} não lidas)</Typography>
            <Typography><strong>Sessões:</strong> {diagnostic?.sessions.active ?? 0} ativas · {diagnostic?.sessions.revoked ?? 0} revogadas</Typography>
            <Typography><strong>Dados:</strong> {diagnostic?.habits.active ?? 0} hábitos ativos · {diagnostic?.workouts ?? 0} treinos · {diagnostic?.meals ?? 0} refeições</Typography>
            <Typography><strong>Agenda / hidratação:</strong> {diagnostic?.agenda.future ?? 0} eventos futuros · {diagnostic?.hydration.records ?? 0} registros</Typography>
            {diagnostic?.alerts.map((alert) => <Typography key={alert.type} color="warning.main"><strong>Alerta:</strong> {alert.message}</Typography>)}
            <Typography variant="subtitle2">Auditoria recente</Typography>
            {(diagnostic?.recentAudit || []).slice(0, 3).map((item) => <Typography key={String(item.id)} variant="body2">{formatDateTime(item.createdAt)} · {item.action}</Typography>)}
            {!diagnostic?.recentAudit.length ? <Typography variant="body2" color="text.secondary">Nenhuma ação administrativa recente.</Typography> : null}
            <AppInput
              label="Motivo da ação crítica"
              value={criticalReason}
              onChange={handleCriticalReasonChange}
              helperText="Obrigatório, mínimo de 8 caracteres"
              fullWidth
            />
            <ActionBar
              className="dashboard-admin-critical-actions"
              direction={{ xs: "column", md: "row" }}
              spacing={1}
              layout="inline"
            >
              <AppButton
                action="primary"
                onClick={() => onRequestCriticalConfirm("toggleRole")}
                disabled={refreshing || criticalReason.trim().length < 8 || String(selectedUser.profile?.id) === String(currentUserId || "")}
              >
                {selectedRole === "admin" ? "Remover admin" : "Tornar admin"}
              </AppButton>
              <AppButton
                action="secondary"
                onClick={() => onRequestCriticalConfirm("toggleStatus")}
                disabled={refreshing || criticalReason.trim().length < 8 || selectedStatus === "soft_deleted" || String(selectedUser.profile?.id) === String(currentUserId || "")}
              >
                {selectedStatus === "blocked" ? "Desbloquear" : "Bloquear"}
              </AppButton>
              <AppButton
                action="secondary"
                onClick={() => onRequestCriticalConfirm("revokeSessions")}
                disabled={refreshing || criticalReason.trim().length < 8 || selectedStatus === "soft_deleted" || String(selectedUser.profile?.id) === String(currentUserId || "")}
              >
                Revogar sessões
              </AppButton>
              <AppButton
                action="secondary"
                onClick={() => onRequestCriticalConfirm("resetPassword")}
                disabled={refreshing || criticalReason.trim().length < 8 || selectedStatus === "soft_deleted"}
              >
                Resetar senha
              </AppButton>
              <AppButton
                action="secondary"
                onClick={() => onRequestCriticalConfirm("restoreUser")}
                disabled={refreshing || criticalReason.trim().length < 8 || selectedStatus !== "soft_deleted"}
              >
                Restaurar conta
              </AppButton>
              <AppButton
                action="destructive"
                onClick={onOpenDeleteDialog}
                disabled={
                  refreshing ||
                  selectedStatus === "soft_deleted" ||
                  String(selectedUser.profile?.id) === String(currentUserId || "")
                }
              >
                Soft delete
              </AppButton>
            </ActionBar>
            {selectedEmail ? (
              <Typography variant="caption" color="text.secondary">
                Confirmação de e-mail exigida para soft delete: {selectedEmail}
              </Typography>
            ) : null}
          </AppStack>
        )}
      </AdminDetailCard>
      </AppStack>

      <ConfirmDialog
        open={criticalConfirm.dialog.open}
        onClose={criticalConfirm.cancel}
        onConfirm={onConfirmCriticalAction}
        title={criticalConfirm.dialog.title}
        description={criticalConfirm.dialog.description}
        confirmText={criticalConfirm.dialog.confirmText}
        busy={refreshing || criticalConfirm.busy}
      />
    </AppStack>
  );
}
