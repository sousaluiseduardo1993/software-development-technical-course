import { alphaColor, applyDarkStyles, getAppTokens, getPalette } from "@/theme/runtime";
import type { Theme } from "@mui/material/styles";

export function createBaseGlobalStyles(theme: Theme) {
  const palette = getPalette(theme);
  const tokens = getAppTokens(theme);

  return {
    "*": { boxSizing: "border-box" },
    ":root": {
      "--public-min-width": "320px",
      "--app-focus-ring": `0 0 0 ${tokens.focus.ringWidth}px var(--mui-palette-primary-main)`,
      "--app-focus-ring-soft":
        `0 0 0 ${tokens.focus.softRingWidth}px color-mix(in srgb, var(--mui-palette-primary-main) ${Math.round(tokens.focus.ringOpacity * 100)}%, var(--mui-palette-background-default))`,
    },
    "html, body, #root": {
      width: "100%",
      minHeight: "100%",
      minWidth: "var(--public-min-width)",
      margin: 0,
    },
    body: {
      fontFamily: '"Work Sans", "Segoe UI", sans-serif',
      color: palette.text.primary,
      background: tokens.surface.interactive.pageLight,
      touchAction: "manipulation",
      WebkitFontSmoothing: "antialiased",
      MozOsxFontSmoothing: "grayscale",
      overflowX: "hidden",
      ...applyDarkStyles(theme, {
        background: tokens.surface.interactive.pageDark,
      }),
    },
    "::selection": {
      background: alphaColor(palette.primary.main, 0.22),
      color: palette.text.primary,
      ...applyDarkStyles(theme, {
        background: alphaColor(palette.primary.main, 0.38),
      }),
    },
    a: { color: "inherit", textDecoration: "none" },
    button: { fontFamily: "inherit" },
    "input, textarea": {
      fontFamily: "inherit",
      color: "inherit",
    },
    ".app-form-dialog-form": {
      display: "contents",
    },
    ".app-notification-alert": {
      width: "100%",
    },
    ".app-form-layout-fieldset": {
      border: 0,
      padding: 0,
      margin: 0,
      minWidth: 0,
      display: "grid",
    },
    "input::placeholder, textarea::placeholder": {
      color: alphaColor(palette.text.secondary, 0.8),
    },
    "h1, h2, h3, h4, h5, h6": {
      margin: 0,
      fontFamily: '"Sora", "Work Sans", sans-serif',
    },
    p: { margin: 0 },
    ".public-shell, .public-shell-main, .public-shell-main > *, .public-shell .MuiContainer-root, .public-shell .MuiToolbar-root, .public-shell .MuiCard-root, .public-shell .MuiCardContent-root, .public-shell .MuiStack-root, .public-shell .MuiGrid-root, .public-shell .MuiDialog-paper, .public-shell .MuiDialogContent-root, .public-shell .MuiDialogActions-root, .public-auth-surface": {
      minWidth: 0,
      maxWidth: "100%",
    },
    ".public-shell-main": {
      width: "100%",
    },
    ".public-shell .MuiDialog-paper": {
      width: "min(100%, calc(100vw - 24px))",
      margin: "12px",
    },
    ".public-shell .MuiDialogContent-root": {
      overflowX: "hidden",
    },
    ".public-shell .MuiDialogActions-root": {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: theme.spacing(1),
    },
    ".public-auth-surface > *": {
      minWidth: 0,
      width: "min(100%, 540px)",
      marginInline: "auto",
    },
    ".public-auth-page .public-auth-login-card": {
      width: "min(100%, 540px)",
      marginInline: "auto",
    },
    ".public-auth-page .public-auth-login-card .app-form-layout-actions": {
      marginTop: theme.spacing(0.25),
    },
  };
}
