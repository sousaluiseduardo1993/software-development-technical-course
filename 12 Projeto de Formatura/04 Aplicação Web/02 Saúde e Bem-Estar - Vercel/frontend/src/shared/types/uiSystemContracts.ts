import type { SxProps, Theme } from "@/shared/ui/mui/styles";

export type UiDensity = "compact" | "standard" | "comfortable";
export type UiSurface = "default" | "inline" | "card" | "table" | "page" | "footer";
export type UiIntent = "default" | "info" | "success" | "warning" | "destructive" | "error";
export type UiActionRole = "primary" | "secondary" | "destructive" | "quiet";
export type UiStateKey =
  | "idle"
  | "loading"
  | "error"
  | "empty"
  | "success"
  | "confirmation";

type VisualPropKey = "sx" | "className" | "style" | "classes" | "slotProps";
type UiSlotPropsRecord = {
  sx?: unknown;
  className?: unknown;
  style?: unknown;
  classes?: unknown;
  slotProps?: object;
};
type SxInput = SxProps<Theme> | false | null | undefined;

export type EntityViewConfig = {
  loadingMessage: string;
  emptyMessage: string;
  desktopBreakpoint: "xs" | "sm" | "md" | "lg" | "xl";
  pageSizeOptions: number[];
  initialPageSize: number;
  selectionEnabled: boolean;
};

const DENSITY_VALUES = new Set<UiDensity>(["compact", "standard", "comfortable"]);
const SURFACE_VALUES = new Set<UiSurface>(["default", "inline", "card", "table", "page", "footer"]);
const INTENT_VALUES = new Set<UiIntent>(["default", "info", "success", "warning", "destructive", "error"]);
const ACTION_ROLE_VALUES = new Set<UiActionRole>(["primary", "secondary", "destructive", "quiet"]);

export const UI_DENSITY_VALUES = Object.freeze([...DENSITY_VALUES]);
export const UI_SURFACE_VALUES = Object.freeze([...SURFACE_VALUES]);
export const UI_INTENT_VALUES = Object.freeze([...INTENT_VALUES]);
export const UI_ACTION_ROLE_VALUES = Object.freeze([...ACTION_ROLE_VALUES]);

export const UiState = Object.freeze<Record<UiStateKey, UiStateKey>>({
  idle: "idle",
  loading: "loading",
  error: "error",
  empty: "empty",
  success: "success",
  confirmation: "confirmation",
});

export const ResponsiveSurfacePolicy = Object.freeze({
  solidBreakpoints: Object.freeze(["xs", "sm", "md"]),
  solidUntil: "md",
  maxSolidWidthPx: 900,
  disallowTransparency: true,
  disallowBackdropBlur: true,
  disallowTranslucentOverlays: true,
});

const DEFAULT_ENTITY_VIEW_CONFIG = Object.freeze<EntityViewConfig>({
  loadingMessage: "Carregando dados...",
  emptyMessage: "Nenhum registro encontrado.",
  desktopBreakpoint: "md",
  pageSizeOptions: [5, 10, 25],
  initialPageSize: 10,
  selectionEnabled: true,
});

type StrippedVisualSlotProps<T extends object> = Omit<T, VisualPropKey> & {
  slotProps?: UiSlotPropsRecord;
};

function isRecord(value: unknown): value is UiSlotPropsRecord {
  return typeof value === "object" && value !== null;
}

function sanitizePageSizeOptions(value: unknown): number[] {
  if (!Array.isArray(value)) return [...DEFAULT_ENTITY_VIEW_CONFIG.pageSizeOptions];
  const parsed = value
    .map((item) => Number(item))
    .filter((item) => Number.isInteger(item) && item > 0);
  return parsed.length ? parsed : [...DEFAULT_ENTITY_VIEW_CONFIG.pageSizeOptions];
}

export function createEntityViewConfig(config: Partial<EntityViewConfig> = {}): EntityViewConfig {
  return {
    ...DEFAULT_ENTITY_VIEW_CONFIG,
    ...config,
    pageSizeOptions: sanitizePageSizeOptions(config.pageSizeOptions),
  };
}

export function resolveDensity(density: unknown, fallback: UiDensity = "standard"): UiDensity {
  return typeof density === "string" && DENSITY_VALUES.has(density as UiDensity)
    ? (density as UiDensity)
    : fallback;
}

export function resolveSurface(surface: unknown, fallback: UiSurface = "default"): UiSurface {
  return typeof surface === "string" && SURFACE_VALUES.has(surface as UiSurface)
    ? (surface as UiSurface)
    : fallback;
}

export function resolveIntent(intent: unknown, fallback: UiIntent = "default"): UiIntent {
  return typeof intent === "string" && INTENT_VALUES.has(intent as UiIntent)
    ? (intent as UiIntent)
    : fallback;
}

export function resolveActionRole(
  actionRole: unknown,
  fallback: UiActionRole = "primary"
): UiActionRole {
  return typeof actionRole === "string" && ACTION_ROLE_VALUES.has(actionRole as UiActionRole)
    ? (actionRole as UiActionRole)
    : fallback;
}

export function composeClassName(
  ...parts: Array<string | false | null | undefined>
): string {
  return parts.filter(Boolean).join(" ");
}

export function stripVisualSlotProps<T extends object>(
  slotProps?: T | null
): StrippedVisualSlotProps<T> {
  if (!isRecord(slotProps)) {
    return {} as StrippedVisualSlotProps<T>;
  }

  const rest = { ...slotProps } as T & UiSlotPropsRecord;
  delete rest.sx;
  delete rest.className;
  delete rest.style;
  delete rest.classes;

  const nested = rest.slotProps;
  if (isRecord(nested)) {
    const nextSlotProps = Object.fromEntries(
      Object.entries(nested).map(([slotName, slotValue]) => [
        slotName,
        isRecord(slotValue) ? stripVisualSlotProps(slotValue) : {},
      ])
    );
    rest.slotProps = nextSlotProps;
  }

  return rest as StrippedVisualSlotProps<T>;
}

function appendSx(items: SxProps<Theme>[], input: SxInput): void {
  if (input == null || input === false) return;

  if (Array.isArray(input)) {
    for (const item of input) {
      if (item != null && item !== false) {
        items.push(item as SxProps<Theme>);
      }
    }
    return;
  }

  items.push(input);
}

export function toSxArray(baseSx?: SxInput, sx?: SxInput): SxProps<Theme> {
  const items: SxProps<Theme>[] = [];
  appendSx(items, baseSx);
  appendSx(items, sx);
  if (!items.length) return {};
  if (items.length === 1) return items[0]!;
  return items as SxProps<Theme>;
}
