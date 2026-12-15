import { ResponsiveSurfacePolicy } from "@/shared/types/uiSystemContracts";
import { getAppTokens, getPalette } from "@/theme/runtime";
import { getDashboardSemanticMatrix } from "@/theme/dashboardSemanticMatrix";
import {
  getDashboardAccountResponsiveStyles,
  getDashboardAccountStyles,
} from "@/theme/globalStyles/dashboardAccountStyles";
import { createBaseGlobalStyles } from "@/theme/globalStyles/baseStyles";
import type { Theme } from "@mui/material/styles";

export function createGlobalStyles(theme: Theme) {
  const palette = getPalette(theme);
  const tokens = getAppTokens(theme);
  const dashboardAccountResponsive = getDashboardAccountResponsiveStyles(theme);
  const rhythmSpacing = tokens.rhythm?.spacing || {};
  const rhythmSectionGap = rhythmSpacing.sectionGap || {};
  const rhythmCardPadding = rhythmSpacing.cardPadding || {};
  const rhythmControls = tokens.rhythm?.controls || {};
  const dashboardSemantics = getDashboardSemanticMatrix(theme);
  const dashboardColorTokens = tokens.dashboard.semantic.colors;
  const dashboardLight = dashboardColorTokens.light;
  const dashboardDark = dashboardColorTokens.dark;
  const solidSurfaceQuery = theme.breakpoints.down(
    tokens.surface?.solidUntil || ResponsiveSurfacePolicy.solidUntil
  );

  return {
    ...createBaseGlobalStyles(theme),
    ".dashboard-shell": {
      "--dash-bg": "var(--dash-page-bg, var(--mui-palette-background-default))",
      "--dash-surface-base": "var(--dash-page-bg, var(--mui-palette-background-default))",
      "--dash-surface-1": "var(--dash-card-bg, var(--mui-palette-background-paper))",
      "--dash-surface-2":
        "var(--dash-panel-bg, color-mix(in srgb, var(--mui-palette-background-paper) 88%, var(--mui-palette-primary-main)))",
      "--dash-surface-3":
        "var(--dash-card-inner-bg, color-mix(in srgb, var(--mui-palette-background-paper) 82%, var(--mui-palette-primary-main)))",
      "--dash-glass": "var(--dash-surface-bg, var(--mui-palette-background-paper))",
      "--dash-border-color": "var(--dash-border, var(--mui-palette-divider))",
      "--dash-border-soft":
        "color-mix(in srgb, var(--dash-border-color) 82%, var(--dash-surface-1))",
      "--dash-border-strong":
        "var(--dash-border-strong-token, color-mix(in srgb, var(--dash-border-color) 62%, var(--mui-palette-primary-main)))",
      "--dash-focus-ring": `0 0 0 ${tokens.focus.ringWidth}px var(--mui-palette-primary-main)`,
      "--dash-focus-ring-soft":
        `0 0 0 ${tokens.focus.softRingWidth}px color-mix(in srgb, var(--mui-palette-primary-main) ${Math.round(tokens.focus.ringOpacity * 100)}%, var(--mui-palette-background-default))`,
      "--dash-shadow-soft":
        "0 8px 22px color-mix(in srgb, var(--mui-palette-common-black) 7%, transparent)",
      "--dash-shadow-card":
        "0 12px 30px color-mix(in srgb, var(--mui-palette-common-black) 9%, transparent)",
      "--dash-shadow-float":
        "0 20px 46px color-mix(in srgb, var(--mui-palette-common-black) 18%, transparent)",
      "--dash-layout-max-width": tokens.dashboard.layoutMaxWidth,
      "--dash-layout-gap": "clamp(14px, 2vw, 26px)",
      "--dash-layout-inline-pad": "clamp(12px, 2.1vw, 30px)",
      "--dash-layout-top-pad": "clamp(12px, 2vw, 24px)",
      "--dash-layout-bottom-mobile": "calc(var(--dash-mobile-bulk-bottom) + 54px)",
      "--dash-layout-bottom-mobile-tight": "calc(var(--dash-mobile-bulk-bottom) + 44px)",
      "--dash-layout-bottom-desktop": "28px",
      "--dash-aside-column": tokens.dashboard.asideColumn,
      "--dash-aside-top-offset": "calc(var(--dash-toolbar-min-height) + 20px)",
      "--dash-toolbar-min-height": tokens.dashboard.toolbarMinHeight.sm,
      "--dash-transition-fast": "0.2s ease",
      "--dash-transition-standard": "0.24s ease",
      "--dash-transition-emphasis": "0.28s ease",
      "--dash-space-2xs": "4px",
      "--dash-space-xs": "8px",
      "--dash-space-sm": "12px",
      "--dash-space-md": "16px",
      "--dash-space-lg": "24px",
      "--dash-space-xl": "32px",
      "--dash-radius-sm": `${tokens.border.radius.sm}px`,
      "--dash-radius-md": `${tokens.border.radius.md}px`,
      "--dash-radius-lg": `${tokens.border.radius.lg}px`,
      "--dash-radius-xl": `${tokens.border.radius.xl}px`,
      "--dash-control-min-height": `${rhythmControls.standard || 44}px`,
      "--dash-control-min-height-compact": `${rhythmControls.compact || 40}px`,
      "--dash-control-min-height-comfortable": `${rhythmControls.comfortable || 48}px`,
      "--dash-rhythm-section-gap": theme.spacing(rhythmSectionGap.standard || 1.5),
      "--dash-rhythm-section-gap-compact": theme.spacing(rhythmSectionGap.compact || 1),
      "--dash-rhythm-section-gap-comfortable": theme.spacing(rhythmSectionGap.comfortable || 2),
      "--dash-rhythm-card-padding": theme.spacing(rhythmCardPadding.standard || 2),
      "--dash-rhythm-card-padding-compact": theme.spacing(rhythmCardPadding.compact || 1.5),
      "--dash-rhythm-card-padding-comfortable": theme.spacing(rhythmCardPadding.comfortable || 2.5),
      "--dash-border-default":
        "color-mix(in srgb, var(--dash-border-color) 88%, var(--dash-surface-1))",
      "--dash-border-active": "var(--dash-border-strong)",
      "--dash-surface-control": "var(--dash-control-bg, var(--dash-surface-2))",
      minHeight: "100vh",
      "@supports (height: 1dvh)": {
        minHeight: "100dvh",
      },
      display: "flex",
      alignItems: "stretch",
      position: "relative",
      isolation: "isolate",
      overflowX: "clip",
      backgroundColor: "var(--dash-bg)",
    },
    "body.dashboard-route": {
      "--dash-page-bg": dashboardLight.page,
      "--dash-header-bg": dashboardLight.header,
      "--dash-sidebar-bg": dashboardLight.sidebar,
      "--dash-footer-bg": dashboardLight.header,
      "--dash-surface-bg": dashboardLight.surface,
      "--dash-panel-bg": dashboardLight.panel,
      "--dash-card-bg": dashboardLight.card,
      "--dash-card-inner-bg": dashboardLight.cardInner,
      "--dash-input-bg": dashboardLight.input,
      "--dash-input-readonly-bg": dashboardLight.inputReadonly,
      "--dash-input-text": "var(--mui-palette-text-primary)",
      "--dash-input-placeholder": "var(--mui-palette-text-secondary)",
      "--dash-input-label": "var(--mui-palette-text-secondary)",
      "--dash-input-helper": "var(--mui-palette-text-secondary)",
      "--dash-menu-bg": dashboardLight.menu,
      "--dash-table-bg": dashboardLight.table,
      "--dash-border": dashboardLight.border,
      "--dash-border-strong-token": dashboardLight.borderStrong,
      "--dash-hover-bg": dashboardLight.hover,
      "--dash-selected-bg": dashboardLight.selected,
      "--dash-disabled-bg": dashboardLight.disabledBg,
      "--dash-disabled-text": dashboardLight.disabledText,
      "--dash-surface-card-start": dashboardSemantics.card.light.start,
      "--dash-surface-card-end": dashboardSemantics.card.light.end,
      "--dash-surface-card-border": dashboardSemantics.card.light.border,
      "--dash-surface-card-shadow": dashboardSemantics.card.light.shadow,
      "--dash-surface-card-shadow-hover": dashboardSemantics.card.light.hoverShadow,
      "--dash-surface-panel-start": dashboardSemantics.panel.light.start,
      "--dash-surface-panel-end": dashboardSemantics.panel.light.end,
      "--dash-surface-panel-border": dashboardSemantics.panel.light.border,
      "--dash-surface-panel-shadow": dashboardSemantics.panel.light.shadow,
      "--dash-surface-panel-shadow-hover": dashboardSemantics.panel.light.hoverShadow,
      "--dash-surface-dialog-start": dashboardSemantics.dialog.light.start,
      "--dash-surface-dialog-end": dashboardSemantics.dialog.light.end,
      "--dash-surface-dialog-border": dashboardSemantics.dialog.light.border,
      "--dash-surface-dialog-shadow": dashboardSemantics.dialog.light.shadow,
      "--dash-solid-card-bg-start": "var(--dash-surface-card-start)",
      "--dash-solid-card-bg-end": "var(--dash-surface-card-end)",
      "--dash-solid-card-border": "var(--dash-surface-card-border)",
      "--dash-solid-card-shadow": "var(--dash-surface-card-shadow)",
      "--dash-solid-card-shadow-hover": "var(--dash-surface-card-shadow-hover)",
      "--dash-solid-panel-bg-start": "var(--dash-surface-panel-start)",
      "--dash-solid-panel-bg-end": "var(--dash-surface-panel-end)",
      "--dash-solid-dialog-bg-start": "var(--dash-surface-dialog-start)",
      "--dash-solid-dialog-bg-end": "var(--dash-surface-dialog-end)",
      "--dash-solid-dialog-border": "var(--dash-surface-dialog-border)",
      "--dash-solid-dialog-shadow": "var(--dash-surface-dialog-shadow)",
      "--dash-hydration-ring-size": tokens.dashboard.ringSize.desktop,
      background: "var(--dash-page-bg)",
      color: "var(--mui-palette-text-primary)",
    },
    '[data-mui-color-scheme="dark"] body.dashboard-route': {
      "--dash-page-bg": dashboardDark.page,
      "--dash-header-bg": dashboardDark.header,
      "--dash-sidebar-bg": dashboardDark.sidebar,
      "--dash-footer-bg": dashboardDark.header,
      "--dash-surface-bg": dashboardDark.surface,
      "--dash-panel-bg": dashboardDark.panel,
      "--dash-card-bg": dashboardDark.card,
      "--dash-card-inner-bg": dashboardDark.cardInner,
      "--dash-input-bg": dashboardDark.input,
      "--dash-input-readonly-bg": dashboardDark.inputReadonly,
      "--dash-input-text": "var(--mui-palette-text-primary)",
      "--dash-input-placeholder":
        "color-mix(in srgb, var(--mui-palette-text-secondary) 86%, var(--dash-input-bg))",
      "--dash-input-label":
        "color-mix(in srgb, var(--mui-palette-text-primary) 76%, var(--mui-palette-text-secondary))",
      "--dash-input-helper": "var(--mui-palette-text-secondary)",
      "--dash-menu-bg": dashboardDark.menu,
      "--dash-table-bg": dashboardDark.table,
      "--dash-border": dashboardDark.border,
      "--dash-border-strong-token": dashboardDark.borderStrong,
      "--dash-hover-bg": dashboardDark.hover,
      "--dash-selected-bg": dashboardDark.selected,
      "--dash-disabled-bg": dashboardDark.disabledBg,
      "--dash-disabled-text": dashboardDark.disabledText,
      "--dash-surface-card-start": dashboardSemantics.card.dark.start,
      "--dash-surface-card-end": dashboardSemantics.card.dark.end,
      "--dash-surface-card-border": dashboardSemantics.card.dark.border,
      "--dash-surface-card-shadow": dashboardSemantics.card.dark.shadow,
      "--dash-surface-card-shadow-hover": dashboardSemantics.card.dark.hoverShadow,
      "--dash-surface-panel-start": dashboardSemantics.panel.dark.start,
      "--dash-surface-panel-end": dashboardSemantics.panel.dark.end,
      "--dash-surface-panel-border": dashboardSemantics.panel.dark.border,
      "--dash-surface-panel-shadow": dashboardSemantics.panel.dark.shadow,
      "--dash-surface-panel-shadow-hover": dashboardSemantics.panel.dark.hoverShadow,
      "--dash-surface-dialog-start": dashboardSemantics.dialog.dark.start,
      "--dash-surface-dialog-end": dashboardSemantics.dialog.dark.end,
      "--dash-surface-dialog-border": dashboardSemantics.dialog.dark.border,
      "--dash-surface-dialog-shadow": dashboardSemantics.dialog.dark.shadow,
      "--dash-solid-card-bg-start": "var(--dash-surface-card-start)",
      "--dash-solid-card-bg-end": "var(--dash-surface-card-end)",
      "--dash-solid-card-border": "var(--dash-surface-card-border)",
      "--dash-solid-card-shadow": "var(--dash-surface-card-shadow)",
      "--dash-solid-card-shadow-hover": "var(--dash-surface-card-shadow-hover)",
      "--dash-solid-panel-bg-start": "var(--dash-surface-panel-start)",
      "--dash-solid-panel-bg-end": "var(--dash-surface-panel-end)",
      "--dash-solid-dialog-bg-start": "var(--dash-surface-dialog-start)",
      "--dash-solid-dialog-bg-end": "var(--dash-surface-dialog-end)",
      "--dash-solid-dialog-border": "var(--dash-surface-dialog-border)",
      "--dash-solid-dialog-shadow": "var(--dash-surface-dialog-shadow)",
      background: "var(--dash-page-bg)",
    },
    ".dashboard-shell, .dashboard-main, .dashboard-main-grid, .dashboard-main-content, .dashboard-page, .dashboard-page-section, .dashboard-card, .dashboard-card-content, .dashboard-mobile-card-content, .app-mobile-info-card-content, .dashboard-card-header, .dashboard-inline-toolbar, .dashboard-data-toolbar, .dashboard-list-root, .dashboard-list-item, .dashboard-grid-frame, .dashboard-account-layout, .dashboard-account-main, .dashboard-account-main-card-content, .dashboard-account-section, .dashboard-account-primary-actions, .dashboard-kpi-card": {
      minWidth: 0,
      maxWidth: "100%",
    },
    ".dashboard-main, .dashboard-main-grid, .dashboard-main-content, .dashboard-page, .dashboard-page-section, .dashboard-card, .dashboard-account-layout, .dashboard-account-main, .dashboard-aside, .dashboard-view-admin, .dashboard-account-page": {
      width: "100%",
      maxWidth: "100%",
    },
    ".dashboard-list-root, .app-responsive-table-list": {
      listStyle: "none",
      margin: 0,
      padding: 0,
      width: "100%",
      minWidth: 0,
      display: "grid",
      gap: "var(--dash-rhythm-section-gap-compact)",
    },
    ".dashboard-list-root > li, .app-responsive-table-list > li, .app-responsive-table-list .app-responsive-table-item": {
      width: "100%",
      minWidth: 0,
      listStyle: "none",
    },
    ".app-responsive-table-item": {
      display: "grid",
      minWidth: 0,
    },
    ".dashboard-row-card": {
      borderColor: "var(--dash-solid-card-border)",
      borderRadius: "var(--dash-radius-lg)",
      background:
        "linear-gradient(160deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
      boxShadow: "none",
    },
    ".dashboard-row-card:hover": {
      boxShadow: "none",
      borderColor: "var(--dash-border-strong)",
    },
    ".dashboard-row-card--selected, .dashboard-row-card[data-selected='true']": {
      borderColor: "var(--mui-palette-primary-main)",
    },
    ".dashboard-main": {
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      backgroundColor: "var(--dash-bg)",
    },
    ".dashboard-main-content": {
      display: "grid",
      alignContent: "start",
      gap: "var(--dash-rhythm-section-gap)",
      minWidth: 0,
      paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 2px)",
    },
    ".dashboard-main-grid": {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      alignItems: "start",
      alignContent: "start",
      width: "100%",
      maxWidth: "var(--dash-layout-max-width)",
      marginInline: "auto",
      gap: "var(--dash-layout-gap)",
      paddingInline: "var(--dash-layout-inline-pad)",
      paddingTop: "var(--dash-layout-top-pad)",
      paddingBottom: "var(--dash-layout-bottom-mobile)",
      flex: "1 1 auto",
    },
    ".dashboard-skip-link": {
      position: "absolute",
      left: "-9999px",
      top: "auto",
      width: "1px",
      height: "1px",
      overflow: "hidden",
    },
    ".dashboard-skip-link:focus": {
      left: "16px",
      top: "16px",
      width: "auto",
      height: "auto",
      zIndex: 2200,
      padding: "10px 14px",
      borderRadius: "12px",
      border: "1px solid var(--dash-border-strong)",
      background: "var(--dash-surface-1)",
      boxShadow: "var(--dash-shadow-soft)",
    },
    ".dashboard-header": {
      overflow: "visible",
      borderBottom: "1px solid var(--dash-border-color)",
      backgroundColor: "var(--dash-header-bg)",
      backgroundImage: "none",
      boxShadow: "none",
    },
    ".dashboard-header-toolbar": {
      minHeight: "var(--dash-toolbar-min-height)",
      display: "flex",
      alignItems: "center",
      gap: "var(--dash-space-xs)",
      paddingInlineStart:
        "max(var(--dash-layout-inline-pad), calc(env(safe-area-inset-left, 0px) + 2px))",
      paddingInlineEnd:
        "max(var(--dash-layout-inline-pad), calc(env(safe-area-inset-right, 0px) + 2px))",
      overflow: "visible",
    },
    ".dashboard-header-toolbar #navToggle": {
      flexShrink: 0,
      minWidth: "var(--dash-control-min-height)",
      minHeight: "var(--dash-control-min-height)",
    },
    ".dashboard-header-title-wrap": {
      minWidth: 0,
      flex: "1 1 auto",
      display: "grid",
      gap: "2px",
    },
    ".dashboard-header-title-wrap #viewTitle": {
      fontWeight: 760,
      letterSpacing: "-0.02em",
    },
    ".dashboard-header-actions": {
      flexShrink: 0,
      gap: "var(--dash-space-xs)",
    },
    ".dashboard-overline": {
      ...tokens.typographyTokens.overline,
    },
    ".dashboard-header-user": {
      maxWidth: "188px",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      padding: "6px 10px",
      border: "1px solid var(--dash-border-soft)",
      borderRadius: "var(--dash-radius-md)",
      backgroundColor: "var(--dash-surface-1)",
      fontWeight: 650,
    },
    ".dashboard-shell #sideNav .MuiDrawer-paper": {
      borderRight: "1px solid var(--dash-border-color)",
      backgroundColor: "var(--dash-sidebar-bg)",
      backgroundImage: "none",
      boxShadow: "var(--dash-shadow-soft)",
    },
    ".dashboard-footer": {
      borderTop: "1px solid var(--dash-border-color)",
      backgroundColor: "var(--dash-footer-bg)",
      width: "100%",
      maxWidth: "var(--dash-layout-max-width)",
      marginInline: "auto",
      paddingInlineStart:
        "max(var(--dash-layout-inline-pad), calc(env(safe-area-inset-left, 0px) + 2px))",
      paddingInlineEnd:
        "max(var(--dash-layout-inline-pad), calc(env(safe-area-inset-right, 0px) + 2px))",
      paddingBlock: "clamp(10px, 1.5vw, 16px)",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "var(--dash-space-sm)",
    },
    ".dashboard-footer > *": {
      minWidth: 0,
    },
    ".dashboard-footer-links": {
      display: "flex",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "8px",
    },
    ".dashboard-support-copy": {
      marginBottom: 0,
    },
    ".dashboard-aside--mobile": {
      display: "block",
      position: "static",
      top: "auto",
      width: "100%",
      minWidth: 0,
      alignSelf: "stretch",
    },
    ".dashboard-aside--mobile .dashboard-card": {
      width: "100%",
      maxWidth: "100%",
      boxShadow: "var(--dash-shadow-soft)",
      marginBottom: "calc(env(safe-area-inset-bottom, 0px) + 8px)",
    },
    ".dashboard-page > *, .dashboard-page-section > *, .dashboard-card-content > *, .dashboard-mobile-card-content > *, .app-mobile-info-card-content > *, .dashboard-card-header > *, .dashboard-inline-toolbar > *, .dashboard-data-toolbar > *, .dashboard-account-layout > *, .dashboard-account-main > *, .dashboard-account-section > *, .dashboard-list-item > *": {
      minWidth: 0,
    },
    ".dashboard-card-content .MuiTypography-root, .dashboard-mobile-card-content .MuiTypography-root, .app-mobile-info-card-content .MuiTypography-root, .dashboard-list-item .MuiTypography-root": {
      overflowWrap: "anywhere",
      wordBreak: "break-word",
    },
    ".dashboard-main .MuiDataGrid-root, .dashboard-main .MuiDataGrid-main, .dashboard-main .MuiDataGrid-columnHeaders, .dashboard-main .MuiDataGrid-virtualScroller, .dashboard-main .MuiDataGrid-virtualScrollerContent, .dashboard-main .MuiTabs-root, .dashboard-main .MuiTabs-scroller, .dashboard-main .MuiTabs-list, .dashboard-main .MuiTableContainer-root, .dashboard-main .MuiDialogContent-root, .dashboard-main .MuiDialogActions-root, .dashboard-main .MuiStack-root, .dashboard-main .MuiGrid-root, .dashboard-main .MuiCard-root, .dashboard-main .MuiCardContent-root": {
      minWidth: 0,
    },
    ".dashboard-main .MuiTable-root": {
      minWidth: 560,
    },
    ".dashboard-shell input, .dashboard-shell textarea, .dashboard-shell select, .dashboard-shell .MuiInputBase-input, .dashboard-shell .MuiOutlinedInput-input, .dashboard-shell .MuiSelect-select": {
      color: "var(--dash-input-text)",
      caretColor: "var(--mui-palette-primary-main)",
    },
    ".dashboard-shell input::placeholder, .dashboard-shell textarea::placeholder, .dashboard-shell .MuiInputBase-input::placeholder": {
      color: "var(--dash-input-placeholder)",
      opacity: 1,
    },
    ".dashboard-shell select option, .dashboard-shell select optgroup": {
      color: "var(--dash-input-text)",
      backgroundColor: "var(--dash-menu-bg)",
    },
    ".dashboard-shell input:-webkit-autofill, .dashboard-shell input:-webkit-autofill:hover, .dashboard-shell input:-webkit-autofill:focus, .dashboard-shell textarea:-webkit-autofill, .dashboard-shell textarea:-webkit-autofill:hover, .dashboard-shell textarea:-webkit-autofill:focus, .dashboard-shell select:-webkit-autofill, .dashboard-shell select:-webkit-autofill:hover, .dashboard-shell select:-webkit-autofill:focus": {
      WebkitTextFillColor: "var(--dash-input-text)",
      caretColor: "var(--dash-input-text)",
      WebkitBoxShadow: "0 0 0 100px var(--dash-input-bg) inset",
      transition: "background-color 9999s ease-out 0s, color 9999s ease-out 0s",
    },
    ".dashboard-focusable:focus-visible, .dashboard-shell .MuiButtonBase-root:focus-visible, .dashboard-shell .MuiSpeedDialAction-fab:focus-visible": {
      outline: 0,
      boxShadow: "var(--dash-focus-ring), var(--dash-focus-ring-soft)",
    },
    ".dashboard-inline-meta": {
      whiteSpace: "normal",
      lineHeight: 1.3,
      overflowWrap: "anywhere",
    },
    ".dashboard-admin-stepup-alert": {
      flex: 1,
      minWidth: 0,
    },
    ".dashboard-page > .app-section-header": {
      paddingInline: "4px",
      paddingBottom: "2px",
      marginBottom: "4px",
    },
    ".dashboard-page > .app-section-header .MuiTypography-h5": {
      fontWeight: 780,
      letterSpacing: "-0.025em",
    },
    ".dashboard-card-toolbar": {
      marginTop: 0,
      padding: "var(--dash-space-sm)",
      border: 0,
      borderRadius: "var(--dash-radius-lg)",
      backgroundColor:
        "color-mix(in srgb, var(--dash-surface-2) 82%, var(--dash-surface-1))",
      boxShadow: "inset 0 0 0 1px var(--dash-border-soft)",
    },
    ".dashboard-card-toolbar .app-filter-bar": {
      marginTop: 0,
    },
    ".dashboard-entity-list-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: "var(--dash-space-sm)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-entity-card-actions": {
      alignSelf: "stretch",
    },
    ".dashboard-grid-frame": {
      width: "100%",
      minHeight: "172px",
      overflow: "hidden",
      borderRadius: "var(--dash-radius-xl)",
    },
    ".app-empty-state, .app-loading-state": {
      color: "var(--mui-palette-text-secondary)",
    },
    ".app-empty-state .MuiTypography-root:first-of-type, .app-error-state .MuiTypography-root:first-of-type": {
      color: "var(--mui-palette-text-primary)",
    },
    "body.dashboard-route .app-form-dialog .MuiDialog-paper:not(.MuiDialog-paperFullScreen)": {
      borderRadius: "var(--dash-radius-xl)",
      borderColor: "var(--dash-surface-dialog-border)",
      boxShadow: "var(--dash-surface-dialog-shadow)",
    },
    "body.dashboard-route .app-form-dialog-content": {
      backgroundColor:
        "color-mix(in srgb, var(--dash-surface-dialog-end) 84%, var(--dash-surface-dialog-start))",
    },
    "body.dashboard-route .app-form-dialog-title": {
      paddingBottom: theme.spacing(1.25),
      fontWeight: 750,
      letterSpacing: "-0.01em",
      borderBottom: "1px solid var(--dash-border-soft)",
      backgroundColor:
        "color-mix(in srgb, var(--dash-card-inner-bg) 82%, transparent)",
    },
    "body.dashboard-route .app-confirm-dialog[data-dialog-intent='destructive'] .app-form-dialog-title": {
      color: "var(--mui-palette-error-main)",
    },
    ".dashboard-list-item, .dashboard-inline-toolbar, .dashboard-data-toolbar, .dashboard-account-page .dashboard-account-section, .dashboard-mobile-info-card": {
      borderColor: "var(--dash-solid-card-border)",
      background:
        "linear-gradient(155deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
    },
    ".dashboard-quick-actions-head": {
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: "10px",
    },
    ".dashboard-quick-actions-toggle": {
      marginTop: "-2px",
    },
    ".dashboard-quick-actions-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: "var(--dash-space-xs)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-quick-actions-card .MuiButton-root": {
      justifyContent: "flex-start",
    },
    ".dashboard-speed-dial": {
      position: "fixed",
      right: "max(16px, env(safe-area-inset-right, 0px))",
      bottom: "max(18px, calc(env(safe-area-inset-bottom, 0px) + 12px))",
      zIndex: 1400,
    },
    "#dashboard-speed-dial-actions .MuiFab-primary": {
      minWidth: "56px",
      minHeight: "56px",
    },
    "#dashboard-speed-dial-actions .MuiSpeedDialAction-fab": {
      minWidth: "44px",
      minHeight: "44px",
    },
    ".dashboard-list-root--mini": {
      gap: theme.spacing(1),
    },
    ".dashboard-empty-overlay, .dashboard-loading-overlay": {
      padding: theme.spacing(2.75),
      borderRadius: theme.spacing(2),
      border: 0,
      background: "transparent",
      boxShadow: "none",
    },
    ".dashboard-home-journey-card .dashboard-kpi-card": {
      boxShadow: "none",
      borderColor: "var(--dash-border-soft)",
    },
    ".dashboard-home-journey-card .dashboard-kpi-card:hover": {
      boxShadow: "none",
    },
    ".dashboard-home-journey-card .dashboard-progress": {
      marginTop: "var(--dash-space-xs)",
    },
    ".dashboard-home-journey-card .dashboard-kpi-card--highlighted": {
      borderColor:
        "color-mix(in srgb, var(--mui-palette-primary-main) 44%, var(--dash-solid-card-border))",
      background:
        "linear-gradient(150deg, color-mix(in srgb, var(--dash-solid-card-bg-start) 84%, var(--mui-palette-primary-main)), var(--dash-solid-card-bg-end))",
    },
    ".dashboard-home-section-card .app-section-header": {
      paddingBottom: "var(--dash-space-xs)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-home-tip-card": {
      borderColor:
        "color-mix(in srgb, var(--mui-palette-primary-main) 24%, var(--dash-solid-card-border))",
      background:
        "linear-gradient(155deg, color-mix(in srgb, var(--dash-solid-panel-bg-start) 92%, var(--mui-palette-primary-main)), var(--dash-solid-panel-bg-end))",
    },
    ".dashboard-home-empty-state": {
      minHeight: "auto",
      padding: "var(--dash-space-md)",
    },
    ".dashboard-notifications-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: "var(--dash-space-xs)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-notifications-card [data-read='false']": {
      borderColor:
        "color-mix(in srgb, var(--mui-palette-primary-main) 44%, var(--dash-border-color))",
      backgroundColor:
        "color-mix(in srgb, var(--dash-selected-bg) 52%, var(--dash-table-bg))",
      boxShadow: "inset 3px 0 0 var(--mui-palette-primary-main)",
    },
    ".dashboard-export-option": {
      height: "100%",
      boxShadow: "none",
      borderColor: "var(--dash-border-soft)",
    },
    ".dashboard-export-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: "var(--dash-space-sm)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-export-option:hover": {
      boxShadow: "none",
      borderColor: "var(--dash-border-strong)",
    },
    ".dashboard-export-option .MuiCardContent-root": {
      height: "100%",
      gridTemplateRows: "auto 1fr auto",
    },
    ".dashboard-export-progress": {
      padding: "var(--dash-space-sm)",
      borderRadius: "var(--dash-radius-md)",
      backgroundColor:
        "color-mix(in srgb, var(--dash-surface-2) 82%, var(--dash-surface-1))",
      boxShadow: "inset 0 0 0 1px var(--dash-border-soft)",
    },
    ".dashboard-mobile-bulk-clear": {
      border: 0,
      background: "none",
      padding: 0,
      margin: 0,
      color: "var(--mui-palette-text-secondary)",
      fontSize: tokens.typographyTokens.label.fontSize,
      fontWeight: tokens.typographyTokens.label.fontWeight,
      cursor: "pointer",
      textDecoration: "underline",
      textUnderlineOffset: "2px",
    },
    ".dashboard-mobile-bulk-bar": {
      border: "1px solid var(--dash-border-color)",
      borderRadius: "var(--dash-radius-lg)",
      background:
        "linear-gradient(155deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
      boxShadow: "var(--dash-shadow-soft)",
      padding: "var(--dash-rhythm-card-padding-compact)",
    },
    ".dashboard-mobile-bulk-bar .dashboard-mobile-bulk-clear": {
      textDecoration: "none",
    },
    ".dashboard-home-journey-intro": {
      minWidth: 0,
    },
    ".dashboard-timeline": {
      margin: 0,
      padding: 0,
    },
    ".dashboard-timeline .MuiTimelineItem-root:before": {
      display: "none",
    },
    ".dashboard-timeline-content": {
      paddingBottom: "12px",
    },
    ".dashboard-timeline .MuiTimelineDot-root": {
      boxShadow: "none",
      border: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-timeline .MuiTimelineConnector-root": {
      backgroundColor: "var(--dash-border-soft)",
    },
    ".dashboard-account-nav-tabs": {
      padding: "8px",
      border: "1px solid var(--dash-solid-card-border)",
      borderRadius: "14px",
      background: "var(--dash-solid-panel-bg-end)",
    },
    ".dashboard-account-nav-tabs .MuiTab-root": {
      minHeight: "44px",
      borderRadius: "10px",
      margin: "2px 0",
    },
    ".dashboard-home-journey-top": {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr)",
      alignItems: "start",
      gap: "12px",
    },
    ".dashboard-home-hydration-quick-slot": {
      width: "100%",
    },
    ".dashboard-view-hydration": {
      position: "relative",
      "--dash-hydration-actions-rail-max":
        `${tokens.dashboard?.component?.hydration?.actionsRailMaxWidth || 520}px`,
      "--dash-hydration-desktop-button-min-width":
        `${tokens.dashboard?.component?.hydration?.desktopButtonMinWidth || 170}px`,
      "--dash-hydration-desktop-actions-gap":
        `${tokens.dashboard?.component?.hydration?.desktopActionsGap || 12}px`,
      "--dash-hydration-desktop-column-gap":
        `${tokens.dashboard?.component?.hydration?.desktopColumnGap || 28}px`,
      "--dash-hydration-step-button-min-width":
        `${tokens.dashboard?.component?.hydration?.stepButtonMinWidth || 72}px`,
    },
    ".dashboard-hydration-card[data-loading='true'] .dashboard-hydration-layout": {
      opacity: 0.72,
      transition: "opacity var(--dash-transition-fast)",
    },
    ".dashboard-hydration-card .MuiAlert-root": {
      width: "100%",
    },
    ".dashboard-hydration-card #hydrationConsumedValue": {
      fontSize: "clamp(1.1rem, 2vw, 1.45rem)",
      lineHeight: 1.15,
    },
    ".dashboard-hydration-card #hydrationPercentValue": {
      marginTop: "2px",
      fontWeight: 750,
      color: "var(--mui-palette-primary-main)",
    },
    ".dashboard-view-admin .MuiTableContainer-root": {
      width: "100%",
      overflowX: "auto",
      overscrollBehaviorX: "contain",
    },
    ".dashboard-view-admin [data-app-tabs='section']": {
      marginTop: 0,
    },
    ".dashboard-view-admin .dashboard-admin-command-bar": {
      padding: "var(--dash-space-sm)",
      border: 0,
      borderRadius: "var(--dash-radius-lg)",
      backgroundColor:
        "color-mix(in srgb, var(--dash-surface-2) 82%, var(--dash-surface-1))",
      boxShadow: "inset 0 0 0 1px var(--dash-border-soft)",
    },
    ".dashboard-view-admin .dashboard-admin-tabs": {
      padding: "6px",
      border: "1px solid var(--dash-border-soft)",
      borderRadius: "var(--dash-radius-lg)",
      backgroundColor: "var(--dash-surface-2)",
    },
    ".dashboard-view-admin .dashboard-admin-tabs .MuiTab-root": {
      minHeight: "var(--dash-control-min-height-compact)",
      borderRadius: "var(--dash-radius-md)",
      border: "1px solid transparent",
    },
    ".dashboard-view-admin .dashboard-admin-tabs .MuiTab-root.Mui-selected": {
      borderColor: "var(--dash-border-strong)",
      backgroundColor: "var(--dash-selected-bg)",
    },
    ".dashboard-view-admin .dashboard-admin-tabs .MuiTabs-indicator": {
      display: "none",
    },
    ".dashboard-view-admin .dashboard-admin-section-card > .MuiCardContent-root > .app-section-header": {
      paddingBottom: "var(--dash-space-xs)",
      borderBottom: "1px solid var(--dash-border-soft)",
    },
    ".dashboard-view-admin .dashboard-admin-kpi-card": {
      height: "100%",
      boxShadow: "none",
    },
    ".dashboard-view-admin .dashboard-admin-kpi-card:hover": {
      boxShadow: "none",
    },
    ".dashboard-view-admin .dashboard-admin-plan-status-chip": {
      alignSelf: "flex-start",
      width: "fit-content",
      minWidth: "72px",
      maxWidth: "100%",
    },
    ".dashboard-view-admin .dashboard-admin-user-detail > .MuiTypography-root": {
      padding: "var(--dash-space-xs) var(--dash-space-sm)",
      border: 0,
      borderBottom: "1px solid var(--dash-border-soft)",
      borderRadius: 0,
      backgroundColor: "transparent",
    },
    ".dashboard-view-admin .dashboard-admin-critical-actions": {
      padding: "var(--dash-space-sm)",
      border: 0,
      borderRadius: "var(--dash-radius-lg)",
      backgroundColor:
        "color-mix(in srgb, var(--mui-palette-error-main) 6%, var(--dash-surface-1))",
      boxShadow:
        "inset 0 0 0 1px color-mix(in srgb, var(--mui-palette-error-main) 24%, var(--dash-border-color))",
    },
    ".dashboard-view-admin .dashboard-admin-security-list > .MuiTypography-body2": {
      padding: "var(--dash-space-xs) var(--dash-space-sm)",
      border: "1px solid var(--dash-border-soft)",
      borderRadius: "var(--dash-radius-md)",
      backgroundColor: "var(--dash-surface-2)",
    },
    ".dashboard-view-admin .app-action-bar": {
      marginTop: 0,
    },
    ".dashboard-shell .MuiButton-contained": {
      boxShadow: "none",
    },
    ".dashboard-shell .MuiButton-contained:hover": {
      transform: "none",
      boxShadow: "none",
    },
    ".dashboard-shell .MuiButton-outlined:hover, .dashboard-shell .MuiIconButton-root:hover": {
      transform: "none",
    },
    ".dashboard-view-admin .MuiTable-root": {
      minWidth: tokens.dashboard?.component?.admin?.tableMinWidth || 680,
    },
    ...getDashboardAccountStyles(theme),
    [solidSurfaceQuery]: {
      "body.dashboard-route": {
        background: "var(--dash-page-bg)",
        backgroundImage: "none",
      },
      ".dashboard-shell, .dashboard-main": {
        backgroundColor: "var(--dash-bg)",
      },
      ".dashboard-header, .dashboard-footer, .dashboard-shell #sideNav .MuiDrawer-paper": {
        backgroundColor: "var(--dash-header-bg)",
        backgroundImage: "none",
      },
      ".dashboard-shell #sideNav .MuiDrawer-paper": {
        backgroundColor: "var(--dash-sidebar-bg)",
      },
      ".MuiAppBar-root, .MuiDrawer-paper, .MuiCard-root, .MuiDialog-paper, .MuiMenu-paper, .MuiPopover-paper, .MuiTooltip-tooltip, .MuiPaper-root": {
        backgroundImage: "none !important",
      },
      ".MuiBackdrop-root:not(.MuiBackdrop-invisible)": {
        backgroundColor: `var(--dash-bg, ${palette.background.default})`,
      },
      ".MuiBackdrop-root.MuiBackdrop-invisible": {
        backgroundColor: "transparent",
      },
      ".MuiDialog-paper, .MuiMenu-paper, .MuiPopover-paper, .MuiTooltip-tooltip": {
        boxShadow: "none !important",
      },
    },
    "@media (max-width: 767.98px)": {
      ".public-shell .MuiDialog-paper": {
        width: "min(100%, calc(100vw - 20px))",
        margin: "10px",
      },
      ".public-shell .MuiDialogActions-root > *": {
        flex: "1 1 100%",
        minWidth: 0,
      },
      ".public-auth-surface": {
        alignItems: "start",
        minHeight: "auto",
        paddingTop: theme.spacing(3.5),
        paddingBottom: theme.spacing(4.5),
      },
      ".dashboard-shell": {
        "--dash-toolbar-min-height": tokens.dashboard.toolbarMinHeight.xs,
        "--dash-layout-gap": "12px",
        "--dash-layout-inline-pad": "10px",
        "--dash-layout-top-pad": "10px",
      },
      ".dashboard-header-user": {
        display: "none",
      },
      ".dashboard-footer": {
        alignItems: "flex-start",
      },
      ".dashboard-footer-links": {
        width: "100%",
      },
      ".dashboard-card-toolbar": {
        padding: "var(--dash-space-xs)",
        borderRadius: "var(--dash-radius-md)",
      },
      ".dashboard-card-toolbar .MuiFormControl-root, .dashboard-card-toolbar .MuiTextField-root": {
        width: "100%",
        flexBasis: "100%",
      },
      ".app-section-header-actions .app-action-bar": {
        width: "100%",
      },
      ".dashboard-page > .app-section-header .app-section-header-actions .MuiButton-root": {
        flex: "1 1 auto",
      },
      "body.dashboard-route .app-form-dialog .MuiDialog-paperFullScreen": {
        borderRadius: 0,
      },
      "body.dashboard-route": {
        "--dash-hydration-ring-size": tokens.dashboard.ringSize.mobile,
      },
      ".dashboard-main .MuiTable-root": {
        minWidth: 520,
      },
      ".dashboard-inline-meta": {
        width: "100%",
      },
      ".dashboard-view-admin .dashboard-admin-command-bar .MuiButton-root": {
        width: "100%",
      },
      ...dashboardAccountResponsive.max600,
    },
    "@media (max-width: 320px)": {
      ".dashboard-shell": {
        "--dash-layout-gap": "10px",
        "--dash-layout-inline-pad": "8px",
      },
      ".dashboard-main .MuiTable-root": {
        minWidth: 500,
      },
      ".dashboard-inline-toolbar, .app-toolbar-inline, .dashboard-data-toolbar": {
        marginTop: theme.spacing(0.75),
      },
      ".dashboard-footer-links .MuiButton-root": {
        width: "100%",
      },
      ".dashboard-speed-dial": {
        right: "max(10px, env(safe-area-inset-right, 0px))",
        bottom: "max(12px, calc(env(safe-area-inset-bottom, 0px) + 8px))",
      },
      "#dashboard-speed-dial-actions .MuiFab-primary": {
        minWidth: "52px",
        minHeight: "52px",
      },
      ".dashboard-card-toolbar": {
        padding: "6px",
      },
      ".dashboard-home-journey-top": {
        gap: "10px",
      },
    },
    "@media (min-width: 768px)": {
      ".dashboard-home-journey-top": {
        gridTemplateColumns: "minmax(0, 1fr) minmax(240px, 272px)",
        gap: "16px",
      },
      ".dashboard-home-hydration-quick-slot": {
        justifySelf: "end",
      },
    },
    "@media (max-width: 1023.98px)": {
      "body.dashboard-route": {
        "--dash-hydration-ring-size": tokens.dashboard.ringSize.tablet,
      },
      ".dashboard-main-grid": {
        paddingBottom: "var(--dash-layout-bottom-mobile-tight)",
      },
      ...dashboardAccountResponsive.max900,
    },
    "@media (min-width: 1024px) and (max-width: 1439.98px)": {
      ...dashboardAccountResponsive.between900And1199,
    },
    "@media (max-width: 1023.98px), (prefers-reduced-motion: reduce)": {
      "body.dashboard-route .dashboard-page > *": {
        animation: "none",
      },
      "body.dashboard-route .dashboard-header, body.dashboard-route .dashboard-footer, body.dashboard-route .dashboard-shell #sideNav .MuiDrawer-paper, body.dashboard-route .dashboard-mobile-bulk-bar": {
        backgroundImage: "none",
      },
    },
    "@media (min-width: 1024px)": {
      ".dashboard-shell": {
        "--dash-toolbar-min-height": tokens.dashboard.toolbarMinHeight.md,
      },
      ".dashboard-main-grid": {
        paddingBottom: "var(--dash-layout-bottom-desktop)",
      },
    },
    "@media (min-width: 1440px)": {
      ...dashboardAccountResponsive.min1200,
    },
    "@media (hover: hover)": {
      ".dashboard-aside--mobile .dashboard-card:hover": {
        transform: "none",
        boxShadow: "var(--dash-shadow-soft)",
      },
    },
    "@media (min-width: 1600px)": {
      ".dashboard-main-grid": {
        gridTemplateColumns: "minmax(0, 1fr) var(--dash-aside-column)",
      },
      ".dashboard-aside": {
        display: "block",
        position: "sticky",
        top: "var(--dash-aside-top-offset)",
        alignSelf: "start",
        minWidth: 0,
      },
    },
    "@media (prefers-reduced-motion: reduce)": {
      ...dashboardAccountResponsive.reducedMotion,
    },
  };
}






