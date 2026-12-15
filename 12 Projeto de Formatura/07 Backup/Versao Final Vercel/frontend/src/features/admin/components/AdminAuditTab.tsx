import type { ChangeEvent, ReactElement } from "react";
import { useMemo, useState } from "react";
import { Chip, FormControl, InputLabel, MenuItem, Select, Typography } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import {
  ActionBar,
  AppButton,
  AppCard,
  AppInput,
  FilterBar,
  InformativeMobileCard,
  ResponsiveTable,
  ConfirmDialog,
  AppStack,
} from "@/shared/components";
import { formatDateTime } from "@/features/admin/utils/adminFormatters";
import type { AdminAuditModel } from "@/types/models";
import type { AdminAuditFilters } from "@/types/ui";
import type { Identifier } from "@/types/global";

type AuditRow = {
  id: string | number;
  createdAt: string;
  action: string;
  status: string;
  adminEmail: string;
  targetEmail: string;
  ip: string;
  details: string;
  source: AdminAuditModel;
};

type AdminAuditTabProps = {
  auditFilters: AdminAuditFilters;
  updateAuditFilters: (partial: Partial<AdminAuditFilters>) => void;
  audit: AdminAuditModel[];
  auditTotal: number;
  selectedUserId: Identifier | null;
  onExportAudit: () => void | Promise<void>;
  refreshing: boolean;
  states: { audit: { loading: boolean; fetching: boolean; error: string } };
  reloadAudit: () => void | Promise<unknown>;
};

export function AdminAuditTab({
  auditFilters,
  updateAuditFilters,
  audit,
  auditTotal,
  selectedUserId,
  onExportAudit,
  refreshing,
  states,
  reloadAudit,
}: AdminAuditTabProps): ReactElement {
  const [selectedAudit, setSelectedAudit] = useState<AdminAuditModel | null>(null);
  const handleActionFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateAuditFilters({ action: event.target.value });
  };

  const handleStatusFilterChange = (event: SelectChangeEvent<string>): void => {
    updateAuditFilters({ status: event.target.value });
  };

  const handleAdminIdFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateAuditFilters({ adminId: event.target.value });
  };

  const handleTargetIdFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateAuditFilters({ targetId: event.target.value });
  };

  const handleStartDateFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateAuditFilters({ startDate: event.target.value });
  };

  const handleEndDateFilterChange = (event: ChangeEvent<HTMLInputElement>): void => {
    updateAuditFilters({ endDate: event.target.value });
  };

  const handleClearFiltersClick = (): void => {
    updateAuditFilters({
      action: "",
      status: "",
      adminId: "",
      targetId: "",
      startDate: "",
      endDate: "",
    });
  };

  const auditRows = useMemo<AuditRow[]>(
    () =>
      (audit || []).map((item) => ({
        id: item.id,
        createdAt: item.createdAt,
        action: item.action,
        status: item.status,
        adminEmail: item.adminEmail || "-",
        targetEmail: item.targetEmail || "-",
        ip: item.ip || "-",
        details: JSON.stringify(item.details.raw),
        source: item,
      })),
    [audit]
  );

  const auditColumns = useMemo<GridColDef<AuditRow>[]>(
    () => [
      {
        field: "createdAt",
        headerName: "Data",
        flex: 0.8,
        minWidth: 140,
        renderCell: ({ row }) => formatDateTime(row.createdAt),
      },
      { field: "action", headerName: "Ação", flex: 0.9, minWidth: 150 },
      {
        field: "status",
        headerName: "Status",
        flex: 0.6,
        minWidth: 120,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            color={String(row.status || "").toUpperCase() === "SUCESSO" ? "success" : "error"}
            label={row.status}
          />
        ),
      },
      { field: "adminEmail", headerName: "Admin", flex: 0.9, minWidth: 170 },
      { field: "targetEmail", headerName: "Alvo", flex: 0.9, minWidth: 170 },
      { field: "ip", headerName: "IP", flex: 0.7, minWidth: 130 },
      {
        field: "details", headerName: "Detalhes", flex: 0.7, minWidth: 130,
        renderCell: ({ row }) => <AppButton action="quiet" size="small" onClick={() => setSelectedAudit(row.source)}>Ver detalhes</AppButton>,
      },
    ],
    []
  );

  return (
    <AppCard
      className="dashboard-admin-section-card dashboard-admin-audit-card"
      marginTop={1}
      title="Auditoria"
      layout="dashboard-panel"
      toolbar={
        <FilterBar layout="inline" marginTop={1}>
          <AppInput label="Ação" value={auditFilters.action} onChange={handleActionFilterChange} />
          <FormControl>
            <InputLabel id="auditStatus">Status</InputLabel>
            <Select
              labelId="auditStatus"
              label="Status"
              value={auditFilters.status}
              onChange={handleStatusFilterChange}
            >
              <MenuItem value="">Todos</MenuItem>
              <MenuItem value="SUCESSO">SUCESSO</MenuItem>
              <MenuItem value="FALHA">FALHA</MenuItem>
            </Select>
          </FormControl>
          <AppInput label="Admin ID" value={auditFilters.adminId} onChange={handleAdminIdFilterChange} />
          <AppInput label="Alvo ID" value={auditFilters.targetId} onChange={handleTargetIdFilterChange} />
          <AppInput
            type="date"
            label="De"
            InputLabelProps={{ shrink: true }}
            value={auditFilters.startDate}
            onChange={handleStartDateFilterChange}
          />
          <AppInput
            type="date"
            label="Até"
            InputLabelProps={{ shrink: true }}
            value={auditFilters.endDate}
            onChange={handleEndDateFilterChange}
          />
        </FilterBar>
      }
    >
      <ActionBar layout="inline" marginTop={1}>
        <AppButton action="secondary" onClick={onExportAudit} disabled={refreshing}>
          Exportar CSV
        </AppButton>
        <AppButton action="quiet" onClick={handleClearFiltersClick}>
          Limpar filtros
        </AppButton>
        <AppButton action="quiet" disabled={selectedUserId == null} onClick={() => updateAuditFilters({ targetId: String(selectedUserId || "") })}>
          Filtrar usuário selecionado
        </AppButton>
        <AppButton action="quiet" onClick={reloadAudit} disabled={states.audit.fetching}>Atualizar</AppButton>
      </ActionBar>

      <ResponsiveTable<AuditRow>
        id="adminAuditTable"
        rows={auditRows}
        columns={auditColumns}
        loading={states.audit.loading || (states.audit.fetching && !auditRows.length)}
        processing={states.audit.fetching && Boolean(auditRows.length)}
        error={states.audit.error}
        onRetry={reloadAudit}
        selectionMode="none"
        serverPagination={{
          page: Math.max(0, auditFilters.page - 1),
          pageSize: auditFilters.limit,
          rowCount: auditTotal,
          onChange: ({ page, pageSize }) => updateAuditFilters({ page: page + 1, limit: pageSize }),
        }}
        pageSizeOptions={[10, 25, 50, 100]}
        preferenceKey="admin_audit"
        emptyMessage="Nenhum evento de auditoria."
        loadingMessage="Carregando auditoria..."
        renderMobileCard={({ row }) => (
          <InformativeMobileCard
            title={row.action}
            subtitle={`${formatDateTime(row.createdAt)} - ${row.ip}`}
            meta={`${row.adminEmail} -> ${row.targetEmail}`}
          >
            <AppButton action="quiet" size="small" onClick={() => setSelectedAudit(row.source)}>Ver detalhes</AppButton>
          </InformativeMobileCard>
        )}
      />

      <ConfirmDialog open={Boolean(selectedAudit)} onClose={() => setSelectedAudit(null)} onConfirm={() => setSelectedAudit(null)} title="Detalhes do evento" confirmText="Fechar" destructive={false}>
        {selectedAudit ? (
          <AppStack spacing={1}>
            <Typography><strong>Ação:</strong> {selectedAudit.action}</Typography>
            <Typography><strong>Status:</strong> {selectedAudit.status}</Typography>
            <Typography><strong>Admin:</strong> {selectedAudit.adminName || selectedAudit.adminEmail || "-"}</Typography>
            <Typography><strong>Alvo:</strong> {selectedAudit.targetName || selectedAudit.targetEmail || "-"}</Typography>
            <Typography><strong>Correlation ID:</strong> {selectedAudit.details.correlationId || "-"}</Typography>
            <Typography><strong>Motivo:</strong> {selectedAudit.details.reason || "-"}</Typography>
            {selectedAudit.details.from || selectedAudit.details.to ? <Typography><strong>Alteração:</strong> {selectedAudit.details.from || "-"} → {selectedAudit.details.to || "-"}</Typography> : null}
            <Typography variant="caption" color="text.secondary">Dados técnicos: {JSON.stringify(selectedAudit.details.raw)}</Typography>
          </AppStack>
        ) : null}
      </ConfirmDialog>
    </AppCard>
  );
}

