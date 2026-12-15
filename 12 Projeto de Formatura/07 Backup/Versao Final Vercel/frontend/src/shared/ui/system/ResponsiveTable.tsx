import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, JSX, ReactNode } from "react";
import { Box, Stack, TablePagination, useMediaQuery, useTheme } from "@mui/material";
import type {
  GridColDef,
  GridColumnVisibilityModel,
  GridDensity,
  GridPaginationModel,
  GridRowSelectionModel,
  GridRowParams,
  GridValidRowModel,
} from "@mui/x-data-grid";
import type { UiDensity } from "@/shared/types/uiSystemContracts";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import { usePersistentState } from "@/shared/hooks/usePersistentState";
import { EmptyState } from "@/shared/ui/system/EmptyState";
import { ErrorState } from "@/shared/ui/system/ErrorState";
import { LoadingState } from "@/shared/ui/system/LoadingState";
import { MobileActions } from "@/shared/ui/system/MobileActions";
import { composeClassName, resolveDensity } from "@/shared/ui/system/contracts";
import {
  normalizeGridPrefs,
  toArraySelection,
  type GridPrefs,
  type RowId,
  type RowRecord,
  type SelectionModelLike,
} from "@/shared/ui/system/responsiveTable.persistence";
import { getAppTokens } from "@/theme/runtime";

const ResponsiveEntityDataGridDesktop = lazy(() =>
  import("@/shared/ui/dashboard/ResponsiveEntityDataGridDesktop").then((module) => ({
    default: module.ResponsiveEntityDataGridDesktop,
  }))
);

type RenderMobileCardArgs<TRow, TRowId extends RowId> = {
  row: TRow;
  rowId: TRowId;
  selected: boolean;
  toggleSelect: (checked: boolean) => void;
};

type RenderMobileBulkActionsArgs<TRowId extends RowId> = {
  selectedIds: TRowId[];
  clearSelection: () => void;
};

export type ResponsiveTableServerPagination = {
  page: number;
  pageSize: number;
  rowCount: number;
  onChange: (model: GridPaginationModel) => void;
};

export type ResponsiveTableProps<
  TRow extends RowRecord = RowRecord,
  TRowId extends RowId = RowId
> = {
  id: string;
  rows: TRow[];
  columns: GridColDef<TRow>[];
  loading?: boolean;
  processing?: boolean;
  error?: string;
  errorTitle?: string;
  onRetry?: () => void;
  retryLabel?: string;
  getRowId?: (row: GridValidRowModel) => TRowId;
  selectedIds?: TRowId[];
  onSelectedIdsChange?: (ids: TRowId[]) => void;
  selectionEnabled?: boolean;
  selectionMode?: "none" | "single" | "multiple";
  onRowClick?: (row: TRow, rowId: TRowId) => void;
  renderMobileCard: (args: RenderMobileCardArgs<TRow, TRowId>) => ReactNode;
  emptyMessage?: string;
  emptyTitle?: string;
  loadingMessage?: string;
  pageSizeOptions?: number[];
  initialPageSize?: number;
  serverPagination?: ResponsiveTableServerPagination;
  preferenceKey?: string;
  mobileSelectionLabel?: string;
  renderMobileBulkActions?: (args: RenderMobileBulkActionsArgs<TRowId>) => ReactNode;
  desktopBreakpoint?: "xs" | "sm" | "md" | "lg" | "xl";
  listClassName?: string;
  stateSurface?: "default" | "inline" | "card" | "table" | "page" | "footer";
  density?: UiDensity;
  intent?: "default" | "info" | "success" | "warning" | "destructive" | "error";
};

export function ResponsiveTable<
  TRow extends RowRecord = RowRecord,
  TRowId extends RowId = RowId
>({
  id,
  rows,
  columns,
  loading,
  processing = false,
  error,
  errorTitle = "Falha ao carregar dados",
  onRetry,
  retryLabel = "Tentar novamente",
  getRowId = (row: GridValidRowModel) => row["id"] as TRowId,
  selectedIds = [],
  onSelectedIdsChange,
  selectionEnabled = true,
  selectionMode,
  onRowClick,
  renderMobileCard,
  emptyMessage = "Nenhum registro encontrado.",
  emptyTitle = "Lista vazia",
  loadingMessage = "Carregando dados...",
  pageSizeOptions = [5, 10, 25],
  initialPageSize = 10,
  serverPagination,
  preferenceKey,
  mobileSelectionLabel,
  renderMobileBulkActions,
  desktopBreakpoint = "md",
  listClassName = "dashboard-list-root",
  stateSurface = "table",
  density = "standard",
  intent = "default",
}: ResponsiveTableProps<TRow, TRowId>): JSX.Element {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const isDesktop = useMediaQuery(theme.breakpoints.up(desktopBreakpoint));
  const storageKey = useMemo(
    () => (preferenceKey ? `sbe_grid_${preferenceKey}` : `sbe_grid_${id}`),
    [id, preferenceKey]
  );
  const legacyStorageKey = useMemo(
    () => (preferenceKey ? `mf_grid_${preferenceKey}` : `mf_grid_${id}`),
    [id, preferenceKey]
  );

  const resolvedDensity = resolveDensity(density) as GridDensity;
  const resolvedSelectionMode = selectionMode ?? (selectionEnabled ? "multiple" : "none");
  const resolvedSelectionEnabled = resolvedSelectionMode !== "none";
  const mobileStackGap =
    tokens.rhythm?.spacing?.sectionGap?.[resolvedDensity] || (resolvedDensity === "compact" ? 1 : 1.4);
  const gridBaseHeight = tokens.rhythm?.controls?.[resolvedDensity] || 44;
  const gridRowHeight = Math.max(42, gridBaseHeight + 2);
  const gridColumnHeaderHeight = Math.max(46, gridBaseHeight + 4);
  const selectedSet = useMemo(() => new Set<TRowId>(selectedIds), [selectedIds]);
  const rowSelectionModel = useMemo<GridRowSelectionModel>(
    () => ({ type: "include", ids: new Set<TRowId>(selectedIds) }),
    [selectedIds]
  );
  const normalizeGridPrefsValue = useCallback(
    (value: unknown): GridPrefs => normalizeGridPrefs(value, initialPageSize),
    [initialPageSize]
  );
  const [gridPrefs, setGridPrefs, resetGridPrefs] = usePersistentState<GridPrefs>(storageKey, {
    density: resolvedDensity,
    paginationModel: { page: 0, pageSize: initialPageSize },
    columnVisibilityModel: {},
  }, normalizeGridPrefsValue, legacyStorageKey);
  const normalizedPrefs = gridPrefs;
  const mobileBatchSize = Math.max(1, initialPageSize);
  const [mobileVisibleCount, setMobileVisibleCount] = useState(mobileBatchSize);
  const mobileRows = useMemo(
    () => (serverPagination ? rows : rows.slice(0, mobileVisibleCount)),
    [mobileVisibleCount, rows, serverPagination]
  );
  const mobileRemainingCount = Math.max(0, rows.length - mobileRows.length);

  useEffect(() => {
    setMobileVisibleCount(mobileBatchSize);
  }, [mobileBatchSize, rows]);

  const clearSelection = useCallback(() => {
    onSelectedIdsChange?.([]);
  }, [onSelectedIdsChange]);

  const handleRowSelectionModelChange = useCallback(
    (model: GridRowSelectionModel) => {
      const ids = toArraySelection<TRowId>(model as SelectionModelLike<TRowId>);
      onSelectedIdsChange?.(resolvedSelectionMode === "single" ? ids.slice(-1) : ids);
    },
    [onSelectedIdsChange, resolvedSelectionMode]
  );

  const handlePaginationModelChange = useCallback(
    (model: GridPaginationModel) => {
      if (serverPagination) {
        serverPagination.onChange(model);
        return;
      }
      setGridPrefs((current) => ({
        ...normalizeGridPrefs(current, initialPageSize),
        paginationModel: model,
      }));
    },
    [initialPageSize, serverPagination, setGridPrefs]
  );

  const handleDensityChange = useCallback(
    (nextDensity: GridDensity) => {
      setGridPrefs((current) => ({
        ...normalizeGridPrefs(current, initialPageSize),
        density: nextDensity,
      }));
    },
    [initialPageSize, setGridPrefs]
  );

  const handleColumnVisibilityModelChange = useCallback(
    (model: GridColumnVisibilityModel) => {
      setGridPrefs((current) => ({
        ...normalizeGridPrefs(current, initialPageSize),
        columnVisibilityModel: model,
      }));
    },
    [initialPageSize, setGridPrefs]
  );

  const handleToggleMobileSelect = useCallback(
    (rowId: TRowId, checked: boolean) => {
      if (!resolvedSelectionEnabled) return;

      const next = checked
        ? resolvedSelectionMode === "single"
          ? [rowId]
          : [...new Set([...selectedIds, rowId])]
        : selectedIds.filter((item) => item !== rowId);
      onSelectedIdsChange?.(next);
      if (checked) {
        const row = rows.find((item) => getRowId(item) === rowId);
        if (row) onRowClick?.(row, rowId);
      }
    },
    [getRowId, onRowClick, onSelectedIdsChange, resolvedSelectionEnabled, resolvedSelectionMode, rows, selectedIds]
  );

  const handleDesktopRowClick = useCallback(
    (params: GridRowParams) => {
      const row = params.row as TRow;
      const rowId = getRowId(row);
      if (resolvedSelectionMode === "single") onSelectedIdsChange?.([rowId]);
      onRowClick?.(row, rowId);
    },
    [getRowId, onRowClick, onSelectedIdsChange, resolvedSelectionMode]
  );
  const handleMobileRowsPerPageChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (!serverPagination) return;
      serverPagination.onChange({ page: 0, pageSize: Number(event.target.value) });
    },
    [serverPagination]
  );

  const desktopPaginationModel = serverPagination
    ? { page: serverPagination.page, pageSize: serverPagination.pageSize }
    : normalizedPrefs.paginationModel;
  const desktopPrefs = { ...normalizedPrefs, paginationModel: desktopPaginationModel };

  const mobileBulkActions = useMemo(
    () =>
      renderMobileBulkActions?.({
        selectedIds,
        clearSelection,
      }),
    [clearSelection, renderMobileBulkActions, selectedIds]
  );

  const noRowsDescription = error || emptyMessage;
  const noRowsTitle = error ? errorTitle : emptyTitle;
  const isLoading = Boolean(loading || processing);
  const retryAction =
    typeof onRetry === "function" ? (
      <ActionButton type="button" action="quiet" size="small" onClick={onRetry}>
        {retryLabel}
      </ActionButton>
    ) : null;

  if (isDesktop) {
    return (
      <Box
        className={composeClassName(
          "dashboard-grid-frame",
          "app-responsive-table",
          `app-density-${resolvedDensity}`
        )}
      >
        <Suspense
          fallback={
            <LoadingState
              label={loadingMessage}
              variant="skeleton"
              density={resolvedDensity}
              intent={intent}
              surface={stateSurface}
            />
          }
        >
          <ResponsiveEntityDataGridDesktop
            id={id}
            rows={rows as readonly GridValidRowModel[]}
            columns={columns as GridColDef[]}
            loading={isLoading && !error}
            getRowId={getRowId}
            selectionEnabled={resolvedSelectionEnabled}
            selectionMode={resolvedSelectionMode}
            normalizedPrefs={desktopPrefs}
            pageSizeOptions={pageSizeOptions}
            paginationMode={serverPagination ? "server" : "client"}
            {...(serverPagination ? { rowCount: serverPagination.rowCount } : {})}
            showQuickFilter={!serverPagination}
            loadingMessage={loadingMessage}
            noRowsTitle={noRowsTitle}
            noRowsDescription={noRowsDescription}
            density={resolvedDensity}
            intent={intent}
            stateSurface={stateSurface}
            onPaginationModelChange={handlePaginationModelChange}
            onRowClick={handleDesktopRowClick}
            onDensityChange={handleDensityChange}
            onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
            onResetView={resetGridPrefs}
            rowHeight={gridRowHeight}
            columnHeaderHeight={gridColumnHeaderHeight}
            {...(error ? { error } : {})}
            {...(resolvedSelectionEnabled
              ? {
                  rowSelectionModel,
                  onRowSelectionModelChange: handleRowSelectionModelChange,
                }
              : {})}
          />
        </Suspense>
      </Box>
    );
  }

  if (error) {
    return (
      <ErrorState
        title={errorTitle}
        description={error}
        action={retryAction}
        className="dashboard-empty-overlay"
        density={resolvedDensity}
        intent={intent}
        surface={stateSurface}
      />
    );
  }

  if (isLoading) {
    return (
      <LoadingState
        label={loadingMessage}
        variant="skeleton"
        className="dashboard-loading-overlay"
        density={resolvedDensity}
        intent={intent}
        surface={stateSurface}
      />
    );
  }

  if (!rows.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyMessage}
        className="dashboard-empty-overlay"
        density={resolvedDensity}
        intent={intent}
        surface={stateSurface}
      />
    );
  }

  return (
    <Stack spacing={mobileStackGap}>
      <Box
        component="ul"
        className={composeClassName(
          listClassName,
          "app-responsive-table-list",
          `app-density-${resolvedDensity}`
        )}
      >
        {mobileRows.map((row) => {
          const rowId = getRowId(row);
          const selected = selectedSet.has(rowId);

          return (
            <Box component="li" key={rowId} className="app-responsive-table-item">
              {renderMobileCard({
                row,
                rowId,
                selected,
                toggleSelect: (checked: boolean) => {
                  handleToggleMobileSelect(rowId, checked);
                },
              })}
            </Box>
          );
        })}
      </Box>

      {!serverPagination && mobileRemainingCount > 0 ? (
        <ActionButton
          type="button"
          action="quiet"
          onClick={() => setMobileVisibleCount((current) => current + mobileBatchSize)}
          aria-label={`Carregar mais registros. ${mobileRemainingCount} restantes.`}
        >
          Carregar mais ({mobileRemainingCount})
        </ActionButton>
      ) : null}

      {serverPagination ? (
        <TablePagination
          component="div"
          count={serverPagination.rowCount}
          page={serverPagination.page}
          rowsPerPage={serverPagination.pageSize}
          rowsPerPageOptions={pageSizeOptions}
          labelRowsPerPage="Itens por página"
          onPageChange={(_event, page) =>
            serverPagination.onChange({ page, pageSize: serverPagination.pageSize })
          }
          onRowsPerPageChange={handleMobileRowsPerPageChange}
        />
      ) : null}

      {resolvedSelectionMode === "multiple" ? (
        <MobileActions
          className="dashboard-mobile-bulk-bar"
          selectedCount={selectedIds.length}
          actions={mobileBulkActions}
          onClear={clearSelection}
          busy={processing}
          clearLabel="Limpar seleção"
          density={resolvedDensity}
          intent={intent}
          surface="table"
          {...(mobileSelectionLabel !== undefined ? { label: mobileSelectionLabel } : {})}
        />
      ) : null}
    </Stack>
  );
}
