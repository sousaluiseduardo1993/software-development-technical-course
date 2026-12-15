import type { CSSObject, Theme } from "@mui/material/styles";
import { ResponsiveSurfacePolicy } from "@/shared/types/uiSystemContracts";
import { APP_THEME_TOKENS } from "@/theme/tokens";
import type { AppThemeTokens } from "@/types/global";

type ThemeWithOptionalHelpers = Theme & {
  appTokens?: AppThemeTokens;
  applyStyles?: (scheme: string, styles: CSSObject) => CSSObject;
};

export const MOBILE_RADIUS = 16;
export const LIGHT_MODE = "light";
export const DARK_MODE = "dark";

export function getPalette(theme: Theme): Theme["palette"] {
  return theme.palette;
}

export function getAppTokens(theme: Theme): AppThemeTokens {
  return theme.appTokens ?? APP_THEME_TOKENS;
}

export function applyDarkStyles(
  theme: Theme,
  styles: CSSObject
): CSSObject {
  const themeWithHelpers = theme as ThemeWithOptionalHelpers;

  if (typeof themeWithHelpers.applyStyles === "function") {
    return themeWithHelpers.applyStyles.call(theme, DARK_MODE, styles);
  }

  return {
    [`[data-mui-color-scheme="${DARK_MODE}"] &`]: styles,
  };
}

export function alphaColor(color: string, value: number): string {
  const percent = Math.max(0, Math.min(100, Number((value * 100).toFixed(2))));
  return `color-mix(in srgb, ${color} ${percent}%, var(--mui-palette-background-paper))`;
}

export function applySolidSurfacesOnMobileTablet(
  theme: Theme,
  styles: CSSObject
): CSSObject {
  const tokens = getAppTokens(theme);
  const solidUntil = tokens.surface?.solidUntil || ResponsiveSurfacePolicy.solidUntil;

  return {
    [theme.breakpoints.down(solidUntil)]: styles,
  };
}

