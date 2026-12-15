import type { Theme } from "@mui/material/styles";
import { getAppTokens } from "@/theme/runtime";

type SurfaceKey = "card" | "panel" | "dialog";

type ResolvedTone = {
  light: {
    start: string;
    end: string;
    border: string;
    shadow: string;
    hoverShadow: string;
  };
  dark: {
    start: string;
    end: string;
    border: string;
    shadow: string;
    hoverShadow: string;
  };
};

type FallbackTone = {
  light: ResolvedTone["light"] & {
    borderKey: string;
    shadowKey: string;
    hoverShadowKey: string;
  };
  dark: ResolvedTone["dark"] & {
    borderKey: string;
    shadowKey: string;
    hoverShadowKey: string;
  };
};

type ToneResolveInput = {
  semantic: {
    surfaces?: Partial<
      Record<
        SurfaceKey,
        {
          light?: Partial<ResolvedTone["light"]>;
          dark?: Partial<ResolvedTone["dark"]>;
        }
      >
    >;
    emphasis?: {
      kpiLightMix?: number;
      kpiDarkMix?: number;
    };
  };
  surface: Partial<
    Record<
      SurfaceKey,
      {
        lightStart?: string;
        lightEnd?: string;
        darkStart?: string;
        darkEnd?: string;
      }
    >
  >;
  border: Record<string, string | undefined>;
  elevation: Record<string, string | undefined>;
  shadow: {
    card?: string;
    cardHover?: string;
    darkCard?: string;
    darkCardHover?: string;
  };
};

function resolveTone(input: ToneResolveInput, key: SurfaceKey, fallback: FallbackTone): ResolvedTone {
  const semanticTone = input.semantic.surfaces?.[key];
  const surfaceTone = input.surface[key];

  return {
    light: {
      start: semanticTone?.light?.start || surfaceTone?.lightStart || fallback.light.start,
      end: semanticTone?.light?.end || surfaceTone?.lightEnd || fallback.light.end,
      border: semanticTone?.light?.border || input.border[fallback.light.borderKey] || fallback.light.border,
      shadow:
        semanticTone?.light?.shadow ||
        input.elevation[fallback.light.shadowKey] ||
        input.shadow.card ||
        fallback.light.shadow,
      hoverShadow:
        semanticTone?.light?.hoverShadow ||
        input.elevation[fallback.light.hoverShadowKey] ||
        input.shadow.cardHover ||
        fallback.light.hoverShadow,
    },
    dark: {
      start: semanticTone?.dark?.start || surfaceTone?.darkStart || fallback.dark.start,
      end: semanticTone?.dark?.end || surfaceTone?.darkEnd || fallback.dark.end,
      border: semanticTone?.dark?.border || input.border[fallback.dark.borderKey] || fallback.dark.border,
      shadow:
        semanticTone?.dark?.shadow ||
        input.elevation[fallback.dark.shadowKey] ||
        input.shadow.darkCard ||
        fallback.dark.shadow,
      hoverShadow:
        semanticTone?.dark?.hoverShadow ||
        input.elevation[fallback.dark.hoverShadowKey] ||
        input.shadow.darkCardHover ||
        fallback.dark.hoverShadow,
    },
  };
}

export function getDashboardSemanticMatrix(theme: Theme) {
  const tokens = getAppTokens(theme);
  const dashboardTokens = tokens.dashboard || {};
  const semanticTokens = dashboardTokens.semantic || {};
  const surfaceTokens = dashboardTokens.surface || {};
  const borderTokens = dashboardTokens.border || {};
  const elevationTokens = dashboardTokens.elevation || {};
  const shadowTokens = dashboardTokens.shadow || {};

  const basePayload: ToneResolveInput = {
    semantic: semanticTokens,
    surface: surfaceTokens,
    border: borderTokens,
    elevation: elevationTokens,
    shadow: shadowTokens,
  };

  const card = resolveTone(basePayload, "card", {
    light: {
      start: "#ffffff",
      end: "#f1f5fb",
      border: "#c3cfdf",
      borderKey: "cardLight",
      shadow: "0 16px 32px #9aa8bc",
      shadowKey: "cardLight",
      hoverShadow: "0 24px 44px #8796ac",
      hoverShadowKey: "cardHoverLight",
    },
    dark: {
      start: "var(--dash-card-bg, var(--mui-palette-background-paper))",
      end: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
      border: "var(--dash-border-strong-token, var(--mui-palette-divider))",
      borderKey: "cardDark",
      shadow: "var(--dash-shadow-card)",
      shadowKey: "cardDark",
      hoverShadow: "var(--dash-shadow-float)",
      hoverShadowKey: "cardHoverDark",
    },
  });

  const panel = resolveTone(basePayload, "panel", {
    light: {
      start: "#f8fbff",
      end: "#ecf3fc",
      border: "#becce0",
      borderKey: "panelLight",
      shadow: card.light.shadow,
      shadowKey: "cardLight",
      hoverShadow: card.light.hoverShadow,
      hoverShadowKey: "cardHoverLight",
    },
    dark: {
      start: "var(--dash-panel-bg, var(--mui-palette-background-paper))",
      end: "var(--dash-card-bg, var(--mui-palette-background-paper))",
      border: "var(--dash-border, var(--mui-palette-divider))",
      borderKey: "panelDark",
      shadow: card.dark.shadow,
      shadowKey: "cardDark",
      hoverShadow: card.dark.hoverShadow,
      hoverShadowKey: "cardHoverDark",
    },
  });

  const dialog = resolveTone(basePayload, "dialog", {
    light: {
      start: "#ffffff",
      end: "#eef3fb",
      border: "#b8c7db",
      borderKey: "dialogLight",
      shadow: "0 24px 54px #8496ae",
      shadowKey: "dialogLight",
      hoverShadow: "0 24px 54px #8496ae",
      hoverShadowKey: "dialogLight",
    },
    dark: {
      start: "var(--dash-panel-bg, var(--mui-palette-background-paper))",
      end: "var(--dash-card-bg, var(--mui-palette-background-paper))",
      border: "var(--dash-border-strong-token, var(--mui-palette-divider))",
      borderKey: "dialogDark",
      shadow: "var(--dash-shadow-float)",
      shadowKey: "dialogDark",
      hoverShadow: "var(--dash-shadow-float)",
      hoverShadowKey: "dialogDark",
    },
  });

  return {
    card,
    panel,
    dialog,
    emphasis: {
      kpiLightMix: Number(semanticTokens.emphasis?.kpiLightMix || 22),
      kpiDarkMix: Number(semanticTokens.emphasis?.kpiDarkMix || 28),
    },
  };
}
