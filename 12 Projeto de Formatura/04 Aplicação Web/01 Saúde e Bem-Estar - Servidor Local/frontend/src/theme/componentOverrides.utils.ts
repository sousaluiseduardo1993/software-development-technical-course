import type { Theme } from "@mui/material/styles";
import { ResponsiveSurfacePolicy } from "@/shared/types/uiSystemContracts";
import type { UiDensity } from "@/shared/types/uiSystemContracts";
import {
  applyDarkStyles,
  applySolidSurfacesOnMobileTablet,
  alphaColor,
  getAppTokens,
  getPalette,
} from "@/theme/runtime";

export function resolveRhythmControlHeight(
  tokens: ReturnType<typeof getAppTokens>,
  density: UiDensity = "standard",
  fallback = 44
) {
  return tokens.rhythm?.controls?.[density] || fallback;
}

export function resolveRhythmTabHeight(
  tokens: ReturnType<typeof getAppTokens>,
  density: UiDensity = "standard",
  fallback = 40
) {
  return tokens.rhythm?.controls?.tab?.[density] || fallback;
}

export function createFocusVisibleRingSx({
  selector = "&.Mui-focusVisible, &:focus-visible",
  ring = "var(--app-focus-ring)",
  softRing = "var(--app-focus-ring-soft)",
}: {
  selector?: string;
  ring?: string;
  softRing?: string;
} = {}) {
  return {
    [selector]: {
      outline: 0,
      boxShadow: `${ring}, ${softRing}`,
    },
  };
}

export function resolveComponentStates(theme: Theme) {
  const tokens = getAppTokens(theme);
  const buttonTokens = tokens.component?.button || {};
  const buttonStateTokens = buttonTokens.state || {};
  const inputTokens = tokens.component?.input || {};
  const inputStateTokens = inputTokens.state || {};
  const cardTokens = tokens.component?.card || {};
  const cardStateTokens = cardTokens.state || {};
  const dialogTokens = tokens.component?.dialog || {};
  const dialogStateTokens = dialogTokens.state || {};
  const alertTokens = tokens.component?.alert || {};
  const textFieldTokens = tokens.component?.textField || {};

  return {
    button: {
      radius: buttonTokens.radius || 14,
      minHeight: buttonTokens.minHeight || 44,
      transition:
        buttonTokens.transition ||
        "transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), background-color 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease",
      state: {
        containedShadowOpacity: buttonStateTokens.containedShadowOpacity || 0.3,
        containedShadowOpacityHover: buttonStateTokens.containedShadowOpacityHover || 0.34,
        containedShadowOpacityDark: buttonStateTokens.containedShadowOpacityDark || 0.34,
        containedShadowOpacityHoverDark: buttonStateTokens.containedShadowOpacityHoverDark || 0.4,
        outlinedBackgroundOpacity: buttonStateTokens.outlinedBackgroundOpacity || 0.86,
        outlinedBackgroundOpacityDark: buttonStateTokens.outlinedBackgroundOpacityDark || 0.54,
        textHoverOpacity: buttonStateTokens.textHoverOpacity || 0.11,
        textHoverOpacityDark: buttonStateTokens.textHoverOpacityDark || 0.24,
      },
    },
    input: {
      radius: inputTokens.radius || 14,
      borderWidthFocus: inputTokens.borderWidthFocus || 2,
      transition:
        inputTokens.transition ||
        "background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease",
      state: {
        backgroundOpacity: inputStateTokens.backgroundOpacity || 0.9,
        backgroundOpacityDark: inputStateTokens.backgroundOpacityDark || 0.62,
        borderOpacity: inputStateTokens.borderOpacity || 0.92,
        borderHoverOpacity: inputStateTokens.borderHoverOpacity || 0.68,
      },
    },
    card: {
      radiusDesktop: cardTokens.radiusDesktop || 24,
      radiusMobile: cardTokens.radiusMobile || 16,
      state: {
        borderOpacity: cardStateTokens.borderOpacity || 0.92,
        shadowOpacityLight: cardStateTokens.shadowOpacityLight || 0.14,
        shadowOpacityDark: cardStateTokens.shadowOpacityDark || 0.34,
      },
    },
    dialog: {
      radiusDesktop: dialogTokens.radiusDesktop || 22,
      radiusMobile: dialogTokens.radiusMobile || 16,
      state: {
        maxHeight: dialogStateTokens.maxHeight || "min(92dvh, 960px)",
        mobileMaxHeight: dialogStateTokens.mobileMaxHeight || "100dvh",
      },
    },
    alert: {
      radius: alertTokens.radius || 14,
      borderOpacity: alertTokens.borderOpacity || 0.9,
      backgroundOpacity: alertTokens.backgroundOpacity || 0.94,
      backgroundOpacityDark: alertTokens.backgroundOpacityDark || 0.66,
    },
    textField: {
      defaultVariant: textFieldTokens.defaultVariant || "outlined",
      helperMarginTop: textFieldTokens.helperMarginTop || 0.5,
    },
  };
}

type FloatingPaperOptions = {
  borderRadius?: number | string;
  borderOpacity?: number;
  backgroundOpacity?: number;
  backgroundOpacityDark?: number;
};

export function createFloatingPaperSurfaceSx(
  theme: Theme,
  {
    borderRadius,
    borderOpacity = 0.9,
    backgroundOpacity = 0.98,
    backgroundOpacityDark = 0.94,
  }: FloatingPaperOptions = {}
) {
  const palette = getPalette(theme);
  const tokens = getAppTokens(theme);

  return {
    borderRadius: borderRadius ?? tokens.border.radius.xl,
    border: `1px solid ${alphaColor(palette.divider, borderOpacity)}`,
    backgroundColor: `var(--dash-menu-bg, ${alphaColor(palette.background.paper, backgroundOpacity)})`,
    ...applySolidSurfacesOnMobileTablet(theme, {
      backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
      backgroundImage: "none",
      boxShadow: "none",
    }),
    ...applyDarkStyles(theme, {
      backgroundColor: `var(--dash-menu-bg, ${alphaColor(palette.background.paper, backgroundOpacityDark)})`,
      [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
        backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
      },
    }),
  };
}
