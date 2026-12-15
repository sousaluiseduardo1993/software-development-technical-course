import type { SxProps, Theme } from "@mui/material/styles";
import { getAppTokens, getPalette } from "@/theme/runtime";
import type {
  UiDensity,
  UiIntent,
  UiSurface,
} from "@/shared/types/uiSystemContracts";

type StateSurface = UiSurface;

type StateSurfaceToken = {
  minHeight?: number | string;
  padding?: number;
};

type StateSurfaceOptions = {
  density?: UiDensity;
  intent?: UiIntent;
};

function resolveSurface<TSurface extends string>(
  base: Record<TSurface, SxProps<Theme>>,
  surface: unknown,
  fallback: TSurface = "inline" as TSurface
): TSurface {
  return typeof surface === "string" &&
    Object.prototype.hasOwnProperty.call(base, surface)
    ? (surface as TSurface)
    : fallback;
}

function resolveDensityScale(tokens: ReturnType<typeof getAppTokens>, density?: UiDensity): number {
  const fallbackScale = tokens?.density?.standard?.spacingScale || 1;
  if (!density || density === "standard") return fallbackScale;
  return tokens?.density?.[density]?.spacingScale || fallbackScale;
}

function resolveIntentOverrides(theme: Theme, intent?: UiIntent): SxProps<Theme> {
  const palette = getPalette(theme);

  if (intent === "warning") {
    return {
      borderColor: "warning.main",
      backgroundColor:
        `color-mix(in srgb, ${palette.warning.main} 14%, var(--dash-card-bg, var(--mui-palette-background-paper)))`,
    };
  }

  if (intent === "destructive" || intent === "error") {
    return {
      borderColor: "error.main",
      backgroundColor:
        `color-mix(in srgb, ${palette.error.main} 12%, var(--dash-card-bg, var(--mui-palette-background-paper)))`,
    };
  }

  if (intent === "success") {
    return {
      borderColor: "success.main",
      backgroundColor:
        `color-mix(in srgb, ${palette.success.main} 12%, var(--dash-card-bg, var(--mui-palette-background-paper)))`,
    };
  }

  return {};
}

function toNumber(value: number | string | undefined, fallback: number): number {
  return typeof value === "number" ? value : fallback;
}

export function getStateSurfaceStyles(
  theme: Theme,
  surface: StateSurface = "inline",
  options: StateSurfaceOptions = {}
): SxProps<Theme> {
  const tokens = getAppTokens(theme);
  const base = (tokens.states || {}) as {
    tableSurface?: StateSurfaceToken;
    cardSurface?: StateSurfaceToken;
    pageSurface?: StateSurfaceToken;
  };
  const densityScale = resolveDensityScale(tokens, options.density);
  const intentOverrides = resolveIntentOverrides(theme, options.intent);

  const surfaces: Record<StateSurface, SxProps<Theme>> = {
    default: {},
    inline: {},
    footer: {},
    table: {
      minHeight: toNumber(base.tableSurface?.minHeight as number | undefined, 140) * densityScale,
      padding: toNumber(base.tableSurface?.padding, 2) * densityScale,
      borderRadius: `${tokens.border.radius.lg}px`,
      border: "1px solid var(--dash-border-soft, var(--mui-palette-divider))",
      backgroundColor:
        "color-mix(in srgb, var(--dash-table-bg, var(--mui-palette-background-paper)) 86%, var(--dash-surface-2, var(--mui-palette-background-default)))",
      textAlign: "center",
      ...intentOverrides,
    },
    card: {
      minHeight: toNumber(base.cardSurface?.minHeight as number | undefined, 120) * densityScale,
      padding: toNumber(base.cardSurface?.padding, 1) * densityScale,
      textAlign: "center",
      ...intentOverrides,
    },
    page: {
      minHeight: base.pageSurface?.minHeight || "40vh",
      padding: toNumber(base.pageSurface?.padding, 3) * densityScale,
      textAlign: "center",
      ...intentOverrides,
    },
  };

  return surfaces[resolveSurface(surfaces, surface, "inline")];
}
