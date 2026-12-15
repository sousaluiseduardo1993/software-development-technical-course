import type {
  GridColumnVisibilityModel,
  GridDensity,
  GridPaginationModel,
  GridRowId,
  GridRowSelectionModel,
  GridValidRowModel,
} from "@mui/x-data-grid";

export type RowId = GridRowId;
export type RowRecord = GridValidRowModel;

export type GridPrefs = {
  density: GridDensity;
  paginationModel: GridPaginationModel;
  columnVisibilityModel: GridColumnVisibilityModel;
};

type GridPrefsInput = {
  density?: unknown;
  paginationModel?: unknown;
  columnVisibilityModel?: unknown;
};

type GridPaginationModelInput = {
  page?: unknown;
  pageSize?: unknown;
};

export type SelectionModelLike<TRowId extends RowId> =
  | GridRowSelectionModel
  | TRowId[]
  | { ids?: Set<TRowId> }
  | null
  | undefined;

export function toArraySelection<TRowId extends RowId>(model: SelectionModelLike<TRowId>): TRowId[] {
  if (!model) return [];
  if (Array.isArray(model)) return model;
  if (typeof model === "object" && "ids" in model && model.ids instanceof Set) {
    return [...model.ids] as TRowId[];
  }
  return [];
}

export function normalizeGridPrefs(value: unknown, initialPageSize: number): GridPrefs {
  const safeValue: GridPrefsInput =
    typeof value === "object" && value !== null ? (value as GridPrefsInput) : {};
  const paginationModel: GridPaginationModelInput =
    typeof safeValue.paginationModel === "object" && safeValue.paginationModel !== null
      ? (safeValue.paginationModel as GridPaginationModelInput)
      : {};
  const columnVisibilityModel: GridColumnVisibilityModel =
    typeof safeValue.columnVisibilityModel === "object" && safeValue.columnVisibilityModel !== null
      ? (safeValue.columnVisibilityModel as GridColumnVisibilityModel)
      : {};

  return {
    density:
      safeValue.density === "compact" || safeValue.density === "comfortable"
        ? safeValue.density
        : "standard",
    paginationModel: {
      page: Number.isFinite(Number(paginationModel.page)) ? Number(paginationModel.page) : 0,
      pageSize: Number.isFinite(Number(paginationModel.pageSize))
        ? Number(paginationModel.pageSize)
        : initialPageSize,
    },
    columnVisibilityModel: { ...columnVisibilityModel },
  };
}

