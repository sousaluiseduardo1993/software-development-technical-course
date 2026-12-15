import { ptBR as materialPtBR } from "@mui/material/locale";
import { createTheme } from "@mui/material/styles";
import type { ThemeOptions } from "@mui/material/styles";
import { createAppComponentOverrides } from "@/theme/componentOverrides";
import { APP_THEME_TOKENS } from "@/theme/tokens";

const semanticColors = APP_THEME_TOKENS.semantic.colors;
const semanticStates = APP_THEME_TOKENS.semantic.states;
const semanticTypographyScale = APP_THEME_TOKENS.semantic.typography.scale;
const semanticRadiusScale = APP_THEME_TOKENS.semantic.radius.scale;
const semanticContexts = APP_THEME_TOKENS.semantic.contexts;

const baseThemeOptions = {
  appTokens: APP_THEME_TOKENS,
  cssVariables: {
    colorSchemeSelector: '[data-mui-color-scheme="%s"]',
  },
  breakpoints: {
    values: {
      xs: 320,
      sm: 768,
      md: 1024,
      lg: 1440,
      xl: 1920,
    },
  },
  spacing: APP_THEME_TOKENS.semantic.spacing.baseUnit * 2,
  colorSchemes: {
    light: {
      palette: {
        primary: {
          main: semanticColors.light.primary,
          dark: "#0a6b4f",
          light: "#42d7ab",
          contrastText: "#f4fff9",
        },
        secondary: {
          main: semanticColors.light.secondary,
          dark: "#e45a24",
          light: "#ff9d69",
          contrastText: "#fff8f3",
        },
        info: { main: semanticStates.info.light },
        success: { main: semanticStates.success.light },
        warning: { main: semanticStates.warning.light },
        error: { main: semanticStates.error.light },
        background: {
          default: semanticColors.light.background,
          paper: semanticColors.light.surface,
        },
        text: semanticColors.light.text,
        divider: semanticColors.light.border,
        action: {
          hover: semanticStates.hover.light,
          selected: semanticStates.action.selected.light,
          focus: semanticStates.action.focus.light,
          disabled: semanticColors.light.text.disabled,
          disabledBackground: semanticStates.disabled.light,
        },
      },
    },
    dark: {
      palette: {
        primary: {
          main: semanticColors.dark.primary,
          dark: "#20bb8e",
          light: "#5aebc4",
          contrastText: "#061711",
        },
        secondary: {
          main: semanticColors.dark.secondary,
          dark: "#ff6f35",
          light: "#ffb884",
          contrastText: "#261104",
        },
        info: { main: semanticStates.info.dark },
        success: { main: semanticStates.success.dark },
        warning: { main: semanticStates.warning.dark },
        error: { main: semanticStates.error.dark },
        background: {
          default: semanticColors.dark.background,
          paper: semanticColors.dark.surface,
        },
        text: semanticColors.dark.text,
        divider: semanticColors.dark.border,
        action: {
          hover: semanticStates.hover.dark,
          selected: semanticStates.action.selected.dark,
          focus: semanticStates.action.focus.dark,
          disabled: semanticColors.dark.text.disabled,
          disabledBackground: semanticStates.disabled.dark,
        },
      },
    },
  },
  shape: {
    borderRadius: semanticRadiusScale.xl,
  },
  mixins: {
    toolbar: {
      minHeight: APP_THEME_TOKENS.rhythm.controls.standard,
      "--app-dashboard-field-min-width": `${semanticContexts.dashboard.fieldMinWidth.standard}px`,
      "--app-public-cta-min-width": `${semanticContexts.public.ctaMinWidth.desktop}px`,
      "@media (min-width:600px)": {
        minHeight: APP_THEME_TOKENS.rhythm.controls.standard,
      },
      [`@media (min-width:${APP_THEME_TOKENS.responsive.breakpoints.desktop === "md" ? 1024 : 900}px)`]:
        {
          minHeight: APP_THEME_TOKENS.rhythm.controls.comfortable,
        },
    },
  },
  typography: {
    fontFamily: '"Work Sans", "Segoe UI", sans-serif',
    h1: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h1.fontWeight,
      fontSize: semanticTypographyScale.h1.fontSize,
      lineHeight: semanticTypographyScale.h1.lineHeight,
      letterSpacing: semanticTypographyScale.h1.letterSpacing,
    },
    h2: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h2.fontWeight,
      fontSize: semanticTypographyScale.h2.fontSize,
      lineHeight: semanticTypographyScale.h2.lineHeight,
      letterSpacing: semanticTypographyScale.h2.letterSpacing,
    },
    h3: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h3.fontWeight,
      fontSize: semanticTypographyScale.h3.fontSize,
      lineHeight: semanticTypographyScale.h3.lineHeight,
      letterSpacing: semanticTypographyScale.h3.letterSpacing,
    },
    h4: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h4.fontWeight,
      fontSize: semanticTypographyScale.h4.fontSize,
      lineHeight: semanticTypographyScale.h4.lineHeight,
      letterSpacing: semanticTypographyScale.h4.letterSpacing,
    },
    h5: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h5.fontWeight,
      fontSize: semanticTypographyScale.h5.fontSize,
      lineHeight: semanticTypographyScale.h5.lineHeight,
      letterSpacing: semanticTypographyScale.h5.letterSpacing,
    },
    h6: {
      fontFamily: '"Sora", "Work Sans", sans-serif',
      fontWeight: semanticTypographyScale.h6.fontWeight,
      fontSize: semanticTypographyScale.h6.fontSize,
      lineHeight: semanticTypographyScale.h6.lineHeight,
      letterSpacing: semanticTypographyScale.h6.letterSpacing,
    },
    body1: {
      fontSize: semanticTypographyScale.body1.fontSize,
      lineHeight: semanticTypographyScale.body1.lineHeight,
      fontWeight: semanticTypographyScale.body1.fontWeight,
    },
    body2: {
      fontSize: semanticTypographyScale.body2.fontSize,
      lineHeight: semanticTypographyScale.body2.lineHeight,
      fontWeight: semanticTypographyScale.body2.fontWeight,
    },
    caption: {
      fontSize: semanticTypographyScale.caption.fontSize,
      lineHeight: semanticTypographyScale.caption.lineHeight,
      fontWeight: semanticTypographyScale.caption.fontWeight,
      letterSpacing: semanticTypographyScale.caption.letterSpacing,
    },
    overline: APP_THEME_TOKENS.typographyTokens.overline,
    subtitle2: APP_THEME_TOKENS.typographyTokens.label,
    button: {
      textTransform: "none",
      fontWeight: semanticTypographyScale.button.fontWeight,
      fontSize: semanticTypographyScale.button.fontSize,
      lineHeight: semanticTypographyScale.button.lineHeight,
      letterSpacing: semanticTypographyScale.button.letterSpacing,
    },
  },
  zIndex: {
    appBar: 1200,
    drawer: 1210,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
  },
};

const appThemeOptions = {
  ...baseThemeOptions,
  components: createAppComponentOverrides(),
};

export const appTheme = createTheme(appThemeOptions as ThemeOptions, materialPtBR);




