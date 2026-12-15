import { useMemo } from "react";
import { styled } from "@mui/material/styles";
import {
  DataGrid,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  type GridColDef,
  type GridColumnVisibilityModel,
  type GridDensity,
  type GridPaginationModel,
  type GridRowParams,
  type GridRowId,
  type GridRowSelectionModel,
  type GridValidRowModel,
} from "@mui/x-data-grid";
import { ptBR as dataGridPtBR } from "@mui/x-data-grid/locales";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import { EmptyState } from "@/shared/ui/system/EmptyState";
import { LoadingState } from "@/shared/ui/system/LoadingState";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";

const DATA_GRID_LOCALE_TEXT = dataGridPtBR.components.MuiDataGrid.defaultProps.localeText;
const EntityDataGrid = styled(DataGrid)({
  flex: 1,
});

type GridPreferences = {
  density: GridDensity;
  paginationModel: GridPaginationModel;
  columnVisibilityModel: GridColumnVisibilityModel;
};

export type ResponsiveEntityDataGridDesktopProps<
  TRow extends GridValidRowModel = GridValidRowModel,
> = {
  id: string;
  rows: readonly TRow[];
  columns: readonly GridColDef<TRow>[];
  loading: boolean;
  error?: string;
  getRowId: (row: GridValidRowModel) => GridRowId;
  selectionEnabled: boolean;
  selectionMode?: "none" | "single" | "multiple";
  rowSelectionModel?: GridRowSelectionModel;
  onRowSelectionModelChange?: (model: GridRowSelectionModel) => void;
  onRowClick?: (params: GridRowParams<TRow>) => void;
  normalizedPrefs: GridPreferences;
  pageSizeOptions: number[];
  paginationMode?: "client" | "server";
  rowCount?: number;
  showQuickFilter?: boolean;
  loadingMessage: string;
  noRowsTitle: string;
  noRowsDescription: string;
  density?: UiDensity;
  intent?: UiIntent;
  stateSurface?: UiSurface;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  onDensityChange: (density: GridDensity) => void;
  onColumnVisibilityModelChange: (model: GridColumnVisibilityModel) => void;
  onResetView: () => void;
  rowHeight?: number;
  columnHeaderHeight?: number;
};

export function ResponsiveEntityDataGridDesktop<
  TRow extends GridValidRowModel = GridValidRowModel,
>({
  id,
  rows,
  columns,
  loading,
  error,
  getRowId,
  selectionEnabled,
  selectionMode = selectionEnabled ? "multiple" : "none",
  rowSelectionModel,
  onRowSelectionModelChange,
  onRowClick,
  normalizedPrefs,
  pageSizeOptions,
  paginationMode = "client",
  rowCount,
  showQuickFilter = true,
  loadingMessage,
  noRowsTitle,
  noRowsDescription,
  density = "standard",
  intent = "default",
  stateSurface = "table",
  onPaginationModelChange,
  onDensityChange,
  onColumnVisibilityModelChange,
  onResetView,
  rowHeight = 46,
  columnHeaderHeight = 48,
}: ResponsiveEntityDataGridDesktopProps<TRow>) {
  const ToolbarSlot = useMemo(
    () =>
      function DataViewToolbarSlot() {
        return (
          <GridToolbarContainer>
            {showQuickFilter ? <GridToolbarQuickFilter debounceMs={250} /> : null}
            <GridToolbarColumnsButton />
            <GridToolbarDensitySelector />
            <GridToolbarExport />
            <ActionButton type="button" size="small" action="quiet" onClick={onResetView}>
              {DASHBOARD_COPY.common.restoreView}
            </ActionButton>
          </GridToolbarContainer>
        );
      },
    [onResetView, showQuickFilter]
  );

  const NoRowsOverlaySlot = useMemo(
    () =>
      function DataViewNoRowsOverlaySlot() {
        return (
          <EmptyState
            title={noRowsTitle}
            description={noRowsDescription}
            className="dashboard-empty-overlay"
            density={density}
            intent={intent}
            surface={stateSurface}
          />
        );
      },
    [density, intent, noRowsDescription, noRowsTitle, stateSurface]
  );

  const NoResultsOverlaySlot = useMemo(
    () =>
      function DataViewNoResultsOverlaySlot() {
        return (
          <EmptyState
            title="Sem resultados para os filtros"
            description="Ajuste os filtros para encontrar os registros."
            className="dashboard-empty-overlay"
            density={density}
            intent={intent}
            surface={stateSurface}
          />
        );
      },
    [density, intent, stateSurface]
  );

  const LoadingOverlaySlot = useMemo(
    () =>
      function DataViewLoadingOverlaySlot() {
        return (
          <LoadingState
            label={loadingMessage}
            variant="skeleton"
            className="dashboard-loading-overlay"
            density={density}
            intent={intent}
            surface={stateSurface}
          />
        );
      },
    [density, intent, loadingMessage, stateSurface]
  );

  const slots = useMemo(
    () => ({
      toolbar: ToolbarSlot,
      loadingOverlay: LoadingOverlaySlot,
      noRowsOverlay: NoRowsOverlaySlot,
      noResultsOverlay: NoResultsOverlaySlot,
    }),
    [LoadingOverlaySlot, NoResultsOverlaySlot, NoRowsOverlaySlot, ToolbarSlot]
  );

  return (
    <EntityDataGrid
      aria-label={id}
      showToolbar
      localeText={DATA_GRID_LOCALE_TEXT}
      rows={rows as readonly GridValidRowModel[]}
      columns={columns as GridColDef[]}
      loading={loading && !error}
      getRowId={getRowId}
      checkboxSelection={selectionEnabled}
      disableMultipleRowSelection={selectionMode === "single"}
      disableRowSelectionOnClick={selectionMode === "none"}
      density={normalizedPrefs.density}
      paginationModel={normalizedPrefs.paginationModel}
      paginationMode={paginationMode}
      {...(rowCount != null ? { rowCount } : {})}
      columnVisibilityModel={normalizedPrefs.columnVisibilityModel}
      columnHeaderHeight={columnHeaderHeight}
      rowHeight={rowHeight}
      onPaginationModelChange={onPaginationModelChange}
      {...(onRowClick ? { onRowClick } : {})}
      onDensityChange={onDensityChange}
      onColumnVisibilityModelChange={onColumnVisibilityModelChange}
      pageSizeOptions={pageSizeOptions}
      slots={slots}
      {...(selectionEnabled && rowSelectionModel ? { rowSelectionModel } : {})}
      {...(selectionEnabled && onRowSelectionModelChange
        ? { onRowSelectionModelChange }
        : {})}
    />
  );
}
