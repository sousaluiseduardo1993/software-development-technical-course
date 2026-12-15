import type { Theme } from "@mui/material/styles";

export function getDashboardAccountStyles(theme: Theme) {
  return {
    ".dashboard-account-layout": {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      alignItems: "start",
      gap: "var(--dash-rhythm-section-gap)",
      width: "100%",
      maxWidth: "min(100%, 1120px)",
      marginInline: "auto",
    },
    ".dashboard-account-page": {
      position: "relative",
      isolation: "isolate",
      overflowX: "hidden",
      overflowY: "visible",
    },
    ".dashboard-account-page .dashboard-page-status": {
      marginTop: "2px",
    },
    ".dashboard-account-page .dashboard-account-main-grid": {
      display: "grid",
      gap: "var(--dash-rhythm-section-gap)",
      alignContent: "start",
    },
    ".dashboard-account-page .dashboard-account-block": {
      display: "grid",
      gap: "var(--dash-rhythm-section-gap-compact)",
      alignItems: "start",
    },
    ".dashboard-account-page .dashboard-account-block--panel": {
      display: "grid",
      alignItems: "start",
    },
    ".dashboard-account-page .dashboard-account-block--double": {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      gap: "var(--dash-rhythm-section-gap-compact)",
    },
    ".dashboard-account-page .dashboard-account-main-card": {
      overflow: "visible",
      borderColor: "var(--dash-surface-card-border)",
    },
    ".dashboard-account-page .dashboard-account-main-card-content": {
      display: "grid",
      gap: "var(--dash-rhythm-section-gap)",
      padding: "var(--dash-rhythm-card-padding)",
    },
    ".dashboard-account-page .dashboard-account-main-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: theme.spacing(1.5),
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-account-page .dashboard-account-form": {
      display: "grid",
      gap: "var(--dash-rhythm-section-gap-compact)",
    },
    ".dashboard-account-page .dashboard-account-section": {
      gap: "var(--dash-rhythm-section-gap-compact)",
      padding: 0,
      border: 0,
      background: "none",
      boxShadow: "none",
    },
    ".dashboard-account-page .dashboard-account-section > .MuiCard-root": {
      boxShadow: "none",
      borderColor: "var(--dash-border-soft)",
      background:
        "linear-gradient(155deg, color-mix(in srgb, var(--dash-solid-panel-bg-start) 94%, var(--dash-surface-1)), var(--dash-solid-panel-bg-end))",
    },
    ".dashboard-account-page .dashboard-account-section-card": {
      borderInlineStartWidth: "3px",
    },
    ".dashboard-account-page .dashboard-account-section-card--profile": {
      borderInlineStartColor:
        "color-mix(in srgb, var(--mui-palette-primary-main) 52%, var(--dash-border-color))",
    },
    ".dashboard-account-page .dashboard-account-section-card--security": {
      borderInlineStartColor:
        "color-mix(in srgb, var(--mui-palette-info-main) 52%, var(--dash-border-color))",
    },
    ".dashboard-account-page .dashboard-account-section-card--notifications": {
      borderInlineStartColor:
        "color-mix(in srgb, var(--mui-palette-secondary-main) 44%, var(--dash-border-color))",
    },
    ".dashboard-account-page .dashboard-account-section-card--billing": {
      borderInlineStartColor:
        "color-mix(in srgb, var(--mui-palette-warning-main) 46%, var(--dash-border-color))",
    },
    ".dashboard-account-page .dashboard-account-section-card--privacy": {
      borderInlineStartColor:
        "color-mix(in srgb, var(--mui-palette-error-main) 46%, var(--dash-border-color))",
    },
    ".dashboard-account-page .dashboard-account-section > .MuiCard-root:hover": {
      boxShadow: "none",
      borderColor: "var(--dash-border-soft)",
    },
    ".dashboard-account-page .dashboard-account-section .app-section-header": {
      paddingBottom: theme.spacing(1),
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-account-page .dashboard-account-section .app-section-header .MuiTypography-h6": {
      fontWeight: 760,
      letterSpacing: "-0.015em",
    },
    ".dashboard-account-page .dashboard-account-section > :first-of-type": {
      minWidth: 0,
    },
    ".dashboard-account-page .dashboard-account-subcard": {
      height: "100%",
    },
    ".dashboard-account-page .dashboard-account-split-grid": {
      alignItems: "stretch",
    },
    ".dashboard-account-page .dashboard-account-card-foot": {
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      columnGap: theme.spacing(1),
      rowGap: theme.spacing(0.75),
      flexWrap: "wrap",
    },
    ".dashboard-account-page .dashboard-account-card-foot > :first-of-type": {
      marginRight: "auto",
    },
    ".dashboard-account-page .dashboard-account-card-foot > *": {
      minWidth: 0,
    },
    ".dashboard-account-page .dashboard-account-inline-action .MuiFormControl-root": {
      flex: "1 1 0",
      minWidth: 0,
    },
    ".dashboard-account-page .dashboard-account-preference-group": {
      display: "grid",
      gap: theme.spacing(0.75),
      minWidth: 0,
      height: "100%",
      padding: theme.spacing(1.25),
      border: "1px solid var(--dash-border-soft)",
      borderRadius: "var(--dash-radius-md)",
      backgroundColor:
        "color-mix(in srgb, var(--dash-surface-2) 68%, var(--dash-surface-1))",
    },
    ".dashboard-account-page .dashboard-account-preference-group .MuiFormGroup-root": {
      marginTop: theme.spacing(0.25),
    },
    ".dashboard-account-page .dashboard-account-item-card": {
      borderRadius: theme.spacing(1.75),
      border: "1px solid var(--dash-solid-card-border)",
      background: "var(--dash-solid-panel-bg-end)",
      boxShadow: "none",
      paddingInline: theme.spacing(1.25),
      paddingBlock: theme.spacing(0.9),
      gap: theme.spacing(1),
    },
    ".dashboard-account-page .dashboard-account-item-card:hover": {
      borderColor: "var(--dash-solid-card-border)",
      backgroundColor: "var(--dash-solid-panel-bg-end)",
    },
    ".dashboard-account-page #profileStatus, .dashboard-account-page #emailStatus, .dashboard-account-page #notificationPrefsStatus": {
      padding: theme.spacing(0.75, 1),
      border: "1px solid color-mix(in srgb, var(--mui-palette-success-main) 42%, var(--dash-border-color))",
      borderRadius: "var(--dash-radius-md)",
      backgroundColor:
        "color-mix(in srgb, var(--mui-palette-success-main) 10%, var(--dash-surface-1))",
    },
    ".dashboard-account-page .dashboard-account-subcard.app-intent-destructive": {
      borderColor:
        "color-mix(in srgb, var(--mui-palette-error-main) 48%, var(--dash-border-color))",
      background:
        "linear-gradient(155deg, color-mix(in srgb, var(--mui-palette-error-main) 8%, var(--dash-solid-card-bg-start)), var(--dash-solid-card-bg-end))",
    },
    ".dashboard-account-page .dashboard-account-inline-link": {
      justifyContent: "flex-start",
      paddingInline: 0,
      minHeight: "44px",
    },
    ".dashboard-account-page .dashboard-list-root, .dashboard-account-page .app-responsive-table-list": {
      listStyle: "none",
      margin: 0,
      padding: 0,
      width: "100%",
      minWidth: 0,
    },
    ".dashboard-account-page .dashboard-list-root > li, .dashboard-account-page .app-responsive-table-list > li, .dashboard-account-page .app-responsive-table-list .app-responsive-table-item": {
      minWidth: 0,
      width: "100%",
    },
    ".dashboard-account-page .dashboard-account-section .dashboard-card-content": {
      minWidth: 0,
      width: "100%",
    },
    ".dashboard-account-page .dashboard-account-item-card .MuiTypography-root": {
      overflowWrap: "anywhere",
      wordBreak: "break-word",
    },
    ".dashboard-account-page .dashboard-account-primary-actions": {
      display: "none",
    },
  };
}

export function getDashboardAccountResponsiveStyles(theme: Theme) {
  return {
    max600: {
      ".dashboard-card-content, .dashboard-mobile-card-content, .dashboard-account-page .dashboard-account-main-card-content": {
        paddingInline: theme.spacing(1.5),
      },
      ".dashboard-account-page .dashboard-account-main-card-content": {
        padding: "var(--dash-rhythm-card-padding-compact)",
        gap: "var(--dash-rhythm-section-gap-compact)",
      },
      ".dashboard-account-page .dashboard-account-main-grid": {
        gap: "var(--dash-rhythm-section-gap-compact)",
      },
    },
    max900: {
      ".dashboard-account-page .dashboard-account-layout": {
        maxWidth: "100%",
      },
      ".dashboard-account-page .dashboard-account-main-card-content, .dashboard-account-page .dashboard-account-section .dashboard-card-content, .dashboard-account-page .dashboard-account-main-grid, .dashboard-account-page .dashboard-account-block, .dashboard-account-page .dashboard-account-split-grid, .dashboard-account-page .dashboard-account-preference-grid, .dashboard-account-page .dashboard-account-inline-action": {
        width: "100%",
        minWidth: 0,
      },
      ".dashboard-account-page .dashboard-account-inline-action": {
        flexDirection: "column !important",
        flexWrap: "nowrap !important",
        alignItems: "stretch !important",
      },
      ".dashboard-account-page .dashboard-account-inline-action > *": {
        width: "100%",
        minWidth: 0,
      },
      ".dashboard-account-page .dashboard-account-inline-action .MuiButton-root": {
        width: "100%",
        minWidth: 0,
      },
      ".dashboard-account-page .dashboard-account-main-card-content, .dashboard-account-page .dashboard-account-section .dashboard-card-content": {
        overflowX: "hidden",
      },
      ".dashboard-account-page .dashboard-account-card-foot": {
        justifyContent: "stretch",
        alignItems: "stretch",
        flexWrap: "nowrap",
      },
      ".dashboard-account-page .dashboard-account-card-foot > :first-of-type": {
        width: "100%",
        marginRight: 0,
      },
      ".dashboard-account-page .dashboard-account-card-foot .MuiButton-root": {
        width: "100%",
        minWidth: 0,
      },
      ".dashboard-account-page #saveProfileBtn, .dashboard-account-page #saveNotificationPrefsBtn": {
        width: "100%",
        minWidth: 0,
      },
    },
    between900And1199: {
      ".dashboard-account-page .dashboard-account-main-card-content": {
        gap: "var(--dash-rhythm-section-gap)",
      },
    },
    min1200: {
      ".dashboard-account-page .dashboard-account-layout": {
        gridTemplateColumns: "minmax(0, 1fr)",
        maxWidth: "min(100%, 1180px)",
      },
    },
    reducedMotion: {
      ".dashboard-account-page *": {
        transition: "none !important",
        animation: "none !important",
      },
    },
  };
}


