import { ResponsiveSurfacePolicy } from "@/shared/types/uiSystemContracts";
import { APP_THEME_TOKENS } from "@/theme/tokens";
import { createGlobalStyles } from "@/theme/createGlobalStyles";
import { createLayoutSurfaceComponentOverrides } from "@/theme/componentOverrides/domains/layoutSurfaces";
import { getDashboardSemanticMatrix } from "@/theme/dashboardSemanticMatrix";
import {
  createFocusVisibleRingSx,
  createFloatingPaperSurfaceSx,
  resolveComponentStates,
  resolveRhythmControlHeight,
  resolveRhythmTabHeight,
} from "@/theme/componentOverrides.utils";
import {
  applyDarkStyles,
  alphaColor,
  applySolidSurfacesOnMobileTablet,
  getAppTokens,
  getPalette,
} from "@/theme/runtime";
import type { Components, Theme } from "@mui/material/styles";
import type {} from "@mui/lab/themeAugmentation";
import type {} from "@mui/x-data-grid/themeAugmentation";

export function createAppComponentOverrides(): Components<Theme> {
  return {
      MuiCssBaseline: {
        styleOverrides: (theme) => createGlobalStyles(theme),
      },
      ...createLayoutSurfaceComponentOverrides(),
      MuiCard: {
        variants: [
          {
            props: { variant: "dashboardPanel" },
            style: {
              borderColor: "var(--dash-surface-panel-border, var(--dash-solid-card-border))",
              background:
                "linear-gradient(160deg, var(--dash-surface-panel-start, var(--dash-solid-panel-bg-start)), var(--dash-surface-panel-end, var(--dash-solid-panel-bg-end)))",
              boxShadow: "var(--dash-surface-panel-shadow, var(--dash-solid-card-shadow))",
            },
          },
          {
            props: { variant: "dashboardKpi" },
            style: {
              borderColor: "var(--dash-surface-card-border, var(--dash-solid-card-border))",
              background:
                "linear-gradient(162deg, color-mix(in srgb, var(--dash-surface-card-start, var(--dash-solid-card-bg-start)) 78%, var(--mui-palette-primary-main)), var(--dash-surface-card-end, var(--dash-solid-card-bg-end)))",
              boxShadow: "var(--dash-surface-card-shadow, var(--dash-solid-card-shadow))",
            },
          },
          {
            props: { variant: "dashboardCompact" },
            style: {
              borderRadius: "var(--dash-radius-lg)",
            },
          },
        ],
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const componentStates = resolveComponentStates(theme);
            const cardStates = componentStates.card;
            const dashboardSemantics = getDashboardSemanticMatrix(theme);
            const dashboardComponentTokens = tokens.dashboard?.component || {};
            const kpiLightMix = Math.max(0, 100 - dashboardSemantics.emphasis.kpiLightMix);
            const kpiDarkMix = Math.max(0, 100 - dashboardSemantics.emphasis.kpiDarkMix);
            const transitionStandard = tokens.interaction?.transitionStandard || "0.24s ease";

            return {
              border: `1px solid ${alphaColor(palette.divider, cardStates.state.borderOpacity)}`,
              borderRadius: cardStates.radiusDesktop,
              background:
                `linear-gradient(164deg, var(--dash-card-bg, ${alphaColor(palette.background.paper, 0.995)}), var(--dash-card-inner-bg, ${alphaColor(palette.background.default, 0.92)}))`,
              boxShadow: `0 14px 30px ${alphaColor(palette.common.black, cardStates.state.shadowOpacityLight)}`,
              transition:
                `transform ${transitionStandard}, background-color ${transitionStandard}, border-color ${transitionStandard}, box-shadow ${transitionStandard}`,
              "&[data-app-layout='dashboard-panel'], &.app-data-card--panel, &.dashboard-mobile-info-card": {
                borderColor: "var(--dash-surface-panel-border, var(--dash-solid-card-border))",
                boxShadow: "var(--dash-surface-panel-shadow, var(--dash-solid-card-shadow))",
                background:
                  "linear-gradient(160deg, var(--dash-surface-panel-start, var(--dash-solid-panel-bg-start)), var(--dash-surface-panel-end, var(--dash-solid-panel-bg-end)))",
              },
              "&.dashboard-row-card": {
                borderColor: "var(--dash-solid-card-border)",
                borderRadius: "var(--dash-radius-lg)",
                background:
                  "linear-gradient(160deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
                boxShadow: "none",
              },
              "&.dashboard-row-card--selected, &[data-selected='true']": {
                borderColor: "var(--mui-palette-primary-main)",
                background:
                  "linear-gradient(160deg, color-mix(in srgb, var(--dash-selected-bg) 72%, var(--dash-solid-panel-bg-start)), var(--dash-solid-panel-bg-end))",
                boxShadow:
                  "inset 3px 0 0 var(--mui-palette-primary-main), 0 0 0 1px color-mix(in srgb, var(--mui-palette-primary-main) 18%, transparent)",
              },
              "&[data-app-layout='dashboard-kpi'], &.app-data-card--kpi, &.dashboard-kpi-card": {
                borderColor: "var(--dash-surface-card-border, var(--dash-solid-card-border))",
                background:
                  `linear-gradient(162deg, color-mix(in srgb, var(--dash-surface-card-start, var(--dash-solid-card-bg-start)) ${kpiLightMix}%, var(--mui-palette-primary-main)), var(--dash-surface-card-end, var(--dash-solid-card-bg-end)))`,
                boxShadow: "var(--dash-surface-card-shadow, var(--dash-solid-card-shadow))",
              },
              "&[data-app-layout='dashboard-compact'], &.app-data-card--compact": {
                borderRadius: tokens.border.radius.lg,
              },
              "@media (hover: hover)": {
                "&[data-app-layout='dashboard-panel']:hover, &.dashboard-mobile-info-card:hover, &.app-data-card--panel:hover": {
                  boxShadow:
                    "var(--dash-surface-panel-shadow-hover, var(--dash-solid-card-shadow-hover))",
                },
                "&[data-app-layout='dashboard-kpi']:hover, &.dashboard-kpi-card:hover, &.app-data-card--kpi:hover": {
                  boxShadow:
                    "var(--dash-surface-card-shadow-hover, var(--dash-solid-card-shadow-hover))",
                },
                "&.dashboard-row-card:hover": {
                  boxShadow: "none",
                },
              },
              "&.dashboard-home-journey-card": {
                borderColor: "var(--dash-surface-card-border, var(--dash-solid-card-border))",
              },
              "&.dashboard-account-nav-card, &.dashboard-account-main-card": {
                borderColor: "var(--dash-surface-card-border, var(--dash-solid-card-border))",
                background:
                  "linear-gradient(155deg, var(--dash-surface-card-start, var(--dash-solid-card-bg-start)), var(--dash-surface-card-end, var(--dash-solid-card-bg-end)))",
              },
              "&.dashboard-account-nav-card .dashboard-account-nav-tabs .MuiTab-root": {
                borderRadius:
                  `${dashboardComponentTokens.listItem?.radius || tokens.border.radius.md}px`,
              },
              "&.public-auth-card": {
                borderRadius: tokens.public.radius.lg,
              },
              ...applySolidSurfacesOnMobileTablet(theme, {
                background: "var(--dash-card-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              }),
              ...applyDarkStyles(theme, {
                background:
                  `linear-gradient(162deg, var(--dash-card-bg, ${alphaColor(palette.background.paper, 0.985)}), var(--dash-card-inner-bg, ${alphaColor(palette.background.default, 0.98)}))`,
                boxShadow: `var(--dash-shadow-card, 0 16px 30px ${alphaColor(palette.common.black, cardStates.state.shadowOpacityDark)})`,
                "&[data-app-layout='dashboard-panel'], &.dashboard-mobile-info-card, &.app-data-card--panel": {
                  borderColor: "var(--dash-surface-panel-border, var(--dash-solid-card-border))",
                  background:
                    "linear-gradient(160deg, var(--dash-surface-panel-start, var(--dash-solid-panel-bg-start)), var(--dash-surface-panel-end, var(--dash-solid-panel-bg-end)))",
                  boxShadow: "var(--dash-surface-panel-shadow, var(--dash-solid-card-shadow))",
                },
              "&.dashboard-row-card": {
                borderColor: "var(--dash-solid-card-border)",
                background:
                  "linear-gradient(160deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
                boxShadow: "none",
              },
              "&.dashboard-row-card--selected, &[data-selected='true']": {
                borderColor: "var(--mui-palette-primary-main)",
                background:
                  "linear-gradient(160deg, color-mix(in srgb, var(--dash-selected-bg) 76%, var(--dash-solid-panel-bg-start)), var(--dash-solid-panel-bg-end))",
                boxShadow:
                  "inset 3px 0 0 var(--mui-palette-primary-main), 0 0 0 1px color-mix(in srgb, var(--mui-palette-primary-main) 22%, transparent)",
              },
                "&[data-app-layout='dashboard-kpi'], &.dashboard-kpi-card, &.app-data-card--kpi": {
                  borderColor: "var(--dash-surface-card-border, var(--dash-solid-card-border))",
                  background:
                    `linear-gradient(162deg, color-mix(in srgb, var(--dash-surface-card-start, var(--dash-solid-card-bg-start)) ${kpiDarkMix}%, var(--mui-palette-primary-main)), var(--dash-surface-card-end, var(--dash-solid-card-bg-end)))`,
                  boxShadow: "var(--dash-surface-card-shadow, var(--dash-solid-card-shadow))",
                },
                "@media (hover: hover)": {
                  "&[data-app-layout='dashboard-panel']:hover, &.dashboard-mobile-info-card:hover, &.app-data-card--panel:hover": {
                    boxShadow:
                      "var(--dash-surface-panel-shadow-hover, var(--dash-solid-card-shadow-hover))",
                  },
                  "&[data-app-layout='dashboard-kpi']:hover, &.dashboard-kpi-card:hover, &.app-data-card--kpi:hover": {
                    boxShadow:
                      "var(--dash-surface-card-shadow-hover, var(--dash-solid-card-shadow-hover))",
                  },
                  "&.dashboard-row-card:hover": {
                    boxShadow: "none",
                  },
                },
                [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                  background: "var(--dash-card-bg, var(--mui-palette-background-paper))",
                  boxShadow: "none",
                },
              }),
            };
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
          size: APP_THEME_TOKENS.density[APP_THEME_TOKENS.density.default].buttonSize,
        },
        variants: [
          {
            props: { variant: "contained", color: "secondary" },
            style: {
              boxShadow:
                "0 12px 24px color-mix(in srgb, var(--mui-palette-secondary-main) 32%, var(--mui-palette-background-default))",
            },
          },
          {
            props: { variant: "contained", size: "small" },
            style: {
              minHeight: 40,
              paddingInline: "12px",
            },
          },
          {
            props: { variant: "contained", size: "medium" },
            style: {
              minHeight: 44,
              paddingInline: "16px",
            },
          },
          {
            props: { variant: "contained", size: "large" },
            style: {
              minHeight: 48,
              paddingInline: "20px",
            },
          },
          {
            props: { variant: "outlined", color: "error" },
            style: {
              borderColor:
                "color-mix(in srgb, var(--mui-palette-error-main) 70%, var(--mui-palette-background-paper))",
              color: "var(--mui-palette-error-main)",
              "&:hover": {
                borderColor: "var(--mui-palette-error-main)",
                backgroundColor:
                  "color-mix(in srgb, var(--mui-palette-error-main) 14%, var(--mui-palette-background-paper))",
              },
            },
          },
          {
            props: { variant: "text", color: "inherit" },
            style: {
              color: "var(--mui-palette-text-secondary)",
              "&:hover": {
                color: "var(--mui-palette-text-primary)",
              },
            },
          },
        ],
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const componentStates = resolveComponentStates(theme);
            const buttonTokens = componentStates.button;
            const buttonMinHeight = resolveRhythmControlHeight(
              tokens,
              APP_THEME_TOKENS.density.default,
              buttonTokens.minHeight
            );

            return {
              borderRadius: buttonTokens.radius,
              minHeight: buttonMinHeight,
              paddingInline: theme.spacing(2),
              fontSize: theme.typography.button.fontSize,
              fontWeight: 700,
              transition: buttonTokens.transition,
              ...createFocusVisibleRingSx(),
              "&:active": {
                transform: `translateY(1px) scale(${tokens.interaction.activeScale})`,
              },
              "&.Mui-disabled": {
                transform: "none",
                boxShadow: "none",
                backgroundColor: palette.action.disabledBackground,
                color: palette.text.disabled,
              },
            };
          },
          sizeSmall: ({
            theme
          }) => ({
            minHeight: resolveRhythmControlHeight(
              getAppTokens(theme),
              "compact",
              APP_THEME_TOKENS.rhythm.controls.compact
            ),
            paddingInline: theme.spacing(1.5),
          }),
          sizeMedium: ({
            theme
          }) => ({
            minHeight: resolveRhythmControlHeight(
              getAppTokens(theme),
              "standard",
              APP_THEME_TOKENS.rhythm.controls.standard
            ),
            paddingInline: theme.spacing(2),
          }),
          sizeLarge: ({
            theme
          }) => ({
            minHeight: resolveRhythmControlHeight(
              getAppTokens(theme),
              "comfortable",
              APP_THEME_TOKENS.rhythm.controls.comfortable
            ),
            paddingInline: theme.spacing(2.5),
          }),
          contained: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const buttonTokens = resolveComponentStates(theme).button;

            return {
              boxShadow: `0 12px 24px ${alphaColor(palette.primary.main, buttonTokens.state.containedShadowOpacity)}`,
              "@media (hover: hover)": {
                "&:hover": {
                  transform: `translateY(-${tokens.interaction.hoverLiftPx}px)`,
                  boxShadow: `0 16px 30px ${alphaColor(palette.primary.main, buttonTokens.state.containedShadowOpacityHover)}`,
                },
              },
              ...applyDarkStyles(theme, {
                boxShadow: `0 14px 30px ${alphaColor(palette.primary.main, buttonTokens.state.containedShadowOpacityDark)}`,
                "@media (hover: hover)": {
                  "&:hover": {
                    transform: `translateY(-${tokens.interaction.hoverLiftPx}px)`,
                    boxShadow: `0 18px 36px ${alphaColor(palette.primary.main, buttonTokens.state.containedShadowOpacityHoverDark)}`,
                  },
                },
              }),
            };
          },
          outlined: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const buttonTokens = resolveComponentStates(theme).button;

            return {
              borderColor: alphaColor(palette.divider, 0.92),
              backgroundColor:
                `var(--dash-surface-control, ${alphaColor(palette.background.paper, buttonTokens.state.outlinedBackgroundOpacity)})`,
              "@media (hover: hover)": {
                "&:hover": {
                  borderColor: alphaColor(palette.primary.main, 0.74),
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                  transform: "translateY(-1px)",
                },
              },
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-surface-control, var(--mui-palette-background-paper))",
                "@media (hover: hover)": {
                  "&:hover": {
                    borderColor: alphaColor(palette.primary.main, 0.72),
                    backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                    transform: "translateY(-1px)",
                  },
                },
              }),
            };
          },
          text: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const buttonTokens = resolveComponentStates(theme).button;

            return {
              "@media (hover: hover)": {
                "&:hover": {
                  backgroundColor: `var(--dash-hover-bg, ${alphaColor(palette.primary.main, buttonTokens.state.textHoverOpacity)})`,
                },
              },
              ...applyDarkStyles(theme, {
                "@media (hover: hover)": {
                  "&:hover": {
                    backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                  },
                },
              }),
            };
          },
        },
      },
      MuiLoadingButton: {
        defaultProps: {
          size: APP_THEME_TOKENS.density[APP_THEME_TOKENS.density.default].buttonSize,
          loadingPosition: "center",
        },
      },
      MuiIconButton: {
        defaultProps: {
          size: "medium",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const iconButtonMinSize = resolveRhythmControlHeight(
              tokens,
              APP_THEME_TOKENS.density.default,
              tokens.touch.minTarget
            );

            return {
              minWidth: iconButtonMinSize,
              minHeight: iconButtonMinSize,
              borderRadius: tokens.border.radius.md,
              border: `1px solid ${alphaColor(palette.divider, 0.86)}`,
              backgroundColor: `var(--dash-surface-control, ${alphaColor(palette.background.paper, 0.92)})`,
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                borderColor: alphaColor(palette.primary.main, 0.62),
                transform: "translateY(-1px)",
              },
              ...createFocusVisibleRingSx(),
              ...applyDarkStyles(theme, {
                border: `1px solid ${alphaColor(palette.divider, 0.92)}`,
                backgroundColor: "var(--dash-surface-control, var(--mui-palette-background-paper))",
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                  borderColor: alphaColor(palette.primary.main, 0.66),
                  transform: "translateY(-1px)",
                },
              }),
            };
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const listItemButtonMinHeight = resolveRhythmControlHeight(
              tokens,
              APP_THEME_TOKENS.density.default,
              tokens.touch.minTarget
            );

            return {
              minHeight: listItemButtonMinHeight,
              borderRadius: tokens.component.button.radius,
              border: `1px solid ${alphaColor(palette.divider, 0.84)}`,
              "&.Mui-selected": {
                borderColor: alphaColor(palette.primary.main, 0.54),
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              },
              "&:hover": {
                borderColor: alphaColor(palette.primary.main, 0.5),
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              ...createFocusVisibleRingSx({ selector: "&.Mui-focusVisible" }),
              ...applyDarkStyles(theme, {
                borderColor: alphaColor(palette.divider, 0.92),
                "&.Mui-selected": {
                  borderColor: alphaColor(palette.primary.main, 0.6),
                  backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                  "&:hover": {
                    backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                  },
                },
                "&:hover": {
                  borderColor: alphaColor(palette.primary.main, 0.58),
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              }),
            };
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              borderRadius: 999,
              fontWeight: 700,
              border: `1px solid ${alphaColor(palette.divider, 0.92)}`,
              backgroundColor: `var(--dash-card-inner-bg, ${alphaColor(palette.background.paper, 0.92)})`,
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
              }),
              "&.MuiChip-colorPrimary": {
                color: "var(--mui-palette-primary-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-primary-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-primary-main)",
              },
              "&.MuiChip-colorSecondary": {
                color: "var(--mui-palette-secondary-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-secondary-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-secondary-main)",
              },
              "&.MuiChip-colorSuccess": {
                color: "var(--mui-palette-success-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-success-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-success-main)",
              },
              "&.MuiChip-colorWarning": {
                color: "var(--mui-palette-warning-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-warning-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-warning-main)",
              },
              "&.MuiChip-colorError": {
                color: "var(--mui-palette-error-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-error-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-error-main)",
              },
              "&.MuiChip-colorInfo": {
                color: "var(--mui-palette-info-contrastText)",
                borderColor: "color-mix(in srgb, var(--mui-palette-info-main) 76%, var(--mui-palette-divider))",
                backgroundColor: "var(--mui-palette-info-main)",
              },
            };
          },
        },
      },
      MuiAlert: {
        variants: [
          {
            props: { severity: "error" },
            style: {
              borderColor:
                "color-mix(in srgb, var(--mui-palette-error-main) 52%, var(--mui-palette-divider))",
            },
          },
          {
            props: { severity: "warning" },
            style: {
              borderColor:
                "color-mix(in srgb, var(--mui-palette-warning-main) 52%, var(--mui-palette-divider))",
            },
          },
          {
            props: { severity: "success" },
            style: {
              borderColor:
                "color-mix(in srgb, var(--mui-palette-success-main) 50%, var(--mui-palette-divider))",
            },
          },
          {
            props: { severity: "info" },
            style: {
              borderColor:
                "color-mix(in srgb, var(--mui-palette-info-main) 50%, var(--mui-palette-divider))",
            },
          },
        ],
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const componentStates = resolveComponentStates(theme);
            const alertTokens = componentStates.alert;

            return {
              alignItems: "flex-start",
              gap: theme.spacing(0.75),
              "& .MuiAlert-icon": {
                marginRight: theme.spacing(0.75),
                marginTop: 1,
              },
              "& .MuiAlert-message": {
                minWidth: 0,
              },
              borderRadius: alertTokens.radius,
              border: `1px solid ${alphaColor(palette.divider, alertTokens.borderOpacity)}`,
              backgroundColor:
                `var(--dash-card-inner-bg, ${alphaColor(palette.background.paper, alertTokens.backgroundOpacity)})`,
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
              }),
            };
          },
        },
      },
      MuiDialog: {
        defaultProps: {
          fullWidth: true,
          scroll: "paper",
        },
        styleOverrides: {
          paper: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const componentStates = resolveComponentStates(theme);
            const dialogTokens = componentStates.dialog;

            return {
              minWidth: 0,
              maxHeight: dialogTokens.state.maxHeight,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              borderRadius: dialogTokens.radiusDesktop,
              border: `1px solid var(--dash-surface-dialog-border, var(--dash-solid-dialog-border, ${palette.divider}))`,
              background:
                "linear-gradient(164deg, var(--dash-surface-dialog-start, var(--dash-solid-dialog-bg-start, var(--mui-palette-background-paper))), var(--dash-surface-dialog-end, var(--dash-solid-dialog-bg-end, color-mix(in srgb, var(--mui-palette-background-paper) 90%, var(--mui-palette-background-default)))))",
              boxShadow: "var(--dash-surface-dialog-shadow, var(--dash-solid-dialog-shadow, var(--dash-shadow-float)))",
              ...applySolidSurfacesOnMobileTablet(theme, {
                borderRadius: dialogTokens.radiusMobile,
                maxHeight: dialogTokens.state.mobileMaxHeight,
                background: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              }),
              ...applyDarkStyles(theme, {
                background:
                  "linear-gradient(164deg, var(--dash-surface-dialog-start, var(--dash-solid-dialog-bg-start, var(--mui-palette-background-paper))), var(--dash-surface-dialog-end, var(--dash-solid-dialog-bg-end, color-mix(in srgb, var(--mui-palette-background-paper) 84%, var(--mui-palette-background-default)))))",
                boxShadow: "var(--dash-surface-dialog-shadow, var(--dash-solid-dialog-shadow, var(--dash-shadow-float)))",
                [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                  background: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                  boxShadow: "none",
                },
              }),
            };
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: ({
            theme
          }) => ({
            paddingBottom: theme.spacing(0.75),
            fontWeight: 700,
            [theme.breakpoints.down("sm")]: {
              paddingInline: theme.spacing(2),
              paddingTop: theme.spacing(2),
              paddingBottom: theme.spacing(1),
            },
          }),
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const sectionGap = tokens.rhythm?.spacing?.sectionGap || {};
            const cardPadding = tokens.rhythm?.spacing?.cardPadding || {};
            const dashboardRhythm = tokens.dashboard?.rhythm || {};
            const dashboardSectionGap = dashboardRhythm.sectionGap || {};
            const dashboardCardPadding = dashboardRhythm.cardPadding || {};

            return {
              minWidth: 0,
              "&.dashboard-card-content": {
                display: "grid",
                alignContent: "start",
                gap: theme.spacing(sectionGap.standard || 1.5),
                padding: theme.spacing(cardPadding.standard || 2),
              },
              "&.dashboard-mobile-card-content": {
                display: "grid",
                alignContent: "start",
                gap: theme.spacing(sectionGap.compact || 1.25),
                padding: theme.spacing(cardPadding.compact || 1.75),
              },
              "&.dashboard-card-content--compact": {
                gap: theme.spacing(sectionGap.compact || 1.25),
              },
              "&.app-data-card-content--panel": {
                gap: theme.spacing(sectionGap.standard || 1.5),
                padding: theme.spacing(cardPadding.standard || 2),
              },
              "&.app-data-card-content--kpi": {
                gap: theme.spacing(sectionGap.compact || 1.1),
                padding: theme.spacing((cardPadding.compact || 1.5) + 0.25),
              },
              "&.app-data-card-content--compact": {
                gap: theme.spacing(sectionGap.compact || 1.1),
                padding: theme.spacing(cardPadding.compact || 1.5),
              },
              "&.dashboard-account-main-card-content": {
                gap: theme.spacing(dashboardSectionGap.standard || sectionGap.standard || 1.5),
                padding: theme.spacing(dashboardCardPadding.standard || cardPadding.standard || 2),
              },
              "&.dashboard-hydration-card-content": {
                gap: "clamp(12px, 2vw, 22px)",
                padding: "clamp(16px, 2.2vw, 28px)",
              },
              "&.dashboard-mobile-card-content, &.app-mobile-info-card-content": {
                display: "grid",
                alignContent: "start",
                gap: theme.spacing(sectionGap.compact || 1.1),
                padding: theme.spacing(cardPadding.compact || 1.5),
              },
              [theme.breakpoints.down("sm")]: {
                "&.dashboard-card-content, &.dashboard-mobile-card-content, &.app-data-card-content--panel, &.app-data-card-content--kpi, &.app-data-card-content--compact": {
                  paddingInline: theme.spacing(cardPadding.compact || 1.5),
                },
                "&.dashboard-hydration-card-content": {
                  padding: "clamp(14px, 3.2vw, 20px)",
                },
                "&.dashboard-account-main-card-content": {
                  paddingInline:
                    theme.spacing(dashboardCardPadding.compact || cardPadding.compact || 1.5),
                  gap: theme.spacing(dashboardSectionGap.compact || sectionGap.compact || 1.25),
                },
              },
            };
          },
        },
      },
      MuiStack: {
        defaultProps: {
          useFlexGap: true,
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const dashboardTokens = tokens.dashboard?.component || {};
            const inlineFieldMin =
              tokens.semantic?.contexts?.dashboard?.fieldMinWidth?.standard ||
              dashboardTokens.inlineForm?.minFieldWidth ||
              220;

            return {
              "&.app-page-layout": {
                width: "100%",
                minWidth: 0,
                alignContent: "start",
                "& > *": {
                  minWidth: 0,
                },
              },
              "&.app-action-bar, &.app-filter-bar, &.app-loading-state, &.app-empty-state, &.app-error-state": {
                minWidth: 0,
                "& > *": {
                  minWidth: 0,
                },
              },
              "&.app-toolbar-inline, &.dashboard-inline-toolbar": {
                flexWrap: "wrap",
                alignItems: "stretch",
                marginTop: theme.spacing(0.75),
                "& > *": {
                  minWidth: 0,
                },
                "& .MuiFormControl-root, & .MuiTextField-root": {
                  width: "100%",
                  minWidth: 0,
                  flex: "1 1 100%",
                },
              },
              "&.dashboard-entity-card-actions": {
                flexWrap: "nowrap",
                justifyContent: "space-between",
                alignItems: "stretch",
                rowGap: 0,
                columnGap: theme.spacing(1),
                "& > *": {
                  minWidth: 0,
                  flex: "1 1 0",
                },
                "& .MuiButton-root": {
                  width: "100%",
                  minWidth: 0,
                  justifyContent: "center",
                  textAlign: "center",
                  whiteSpace: "normal",
                  overflowWrap: "anywhere",
                  lineHeight: 1.25,
                  paddingInline: theme.spacing(1.25),
                },
                [theme.breakpoints.up("sm")]: {
                  columnGap: theme.spacing(1.25),
                  "& .MuiButton-root": {
                    paddingInline: theme.spacing(1.5),
                  },
                },
              },
              "&.app-section-header .app-section-header-actions": {
                rowGap: theme.spacing(0.75),
              },
              "&.dashboard-hydration-layout": {
                alignItems: "stretch",
                gap: "clamp(16px, 2.4vw, 30px)",
              },
              [theme.breakpoints.up("md")]: {
                "&.app-toolbar-inline, &.dashboard-inline-toolbar": {
                  alignItems: "center",
                },
                "&.app-toolbar-inline .MuiFormControl-root, &.app-toolbar-inline .MuiTextField-root, &.dashboard-inline-toolbar .MuiFormControl-root, &.dashboard-inline-toolbar .MuiTextField-root": {
                  width: "auto",
                  minWidth: inlineFieldMin,
                  flex: `1 1 ${inlineFieldMin}px`,
                },
              },
            };
          },
        },
      },
      MuiFormHelperText: {
        defaultProps: {
          margin: "dense",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const textFieldTokens = resolveComponentStates(theme).textField;
            return {
              marginInline: 0,
              marginTop: theme.spacing(textFieldTokens.helperMarginTop),
              lineHeight: 1.45,
              color: "var(--dash-input-helper, var(--mui-palette-text-secondary))",
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              },
              "&.Mui-error": {
                color: palette.error.main,
              },
            };
          },
        },
      },
      MuiContainer: {
        defaultProps: {
          maxWidth: "lg",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const sectionGap = tokens.rhythm?.spacing?.sectionGap || {};
            const pageGap = tokens.rhythm?.spacing?.pageGap || {};
            const contextSpacing = tokens.semantic?.contexts || {};

            return {
              minWidth: 0,
              "&.app-container": {
                width: "100%",
                minWidth: 0,
              },
              "&.app-container--public": {
                gap: theme.spacing(contextSpacing.public?.sectionGap?.standard || 1.75),
              },
              "&.app-container--dashboard": {
                gap: theme.spacing(contextSpacing.dashboard?.sectionGap?.standard || 1.5),
              },
              "&.app-page-container": {
                width: "100%",
                display: "grid",
                alignContent: "start",
                gap:
                  `var(--app-page-container-gap, ${theme.spacing(pageGap.standard || sectionGap.standard || 1.5)})`,
                paddingBlock:
                  `var(--app-page-container-padding-block, ${theme.spacing(pageGap.standard || sectionGap.standard || 1.5)})`,
                "& > *": {
                  minWidth: 0,
                },
              },
              "&.app-page-container.app-density-compact": {
                gap:
                  `var(--app-page-container-gap, ${theme.spacing(pageGap.compact || sectionGap.compact || 1)})`,
                paddingBlock:
                  `var(--app-page-container-padding-block, ${theme.spacing(pageGap.compact || sectionGap.compact || 1)})`,
              },
              "&.app-page-container.app-density-comfortable": {
                gap:
                  `var(--app-page-container-gap, ${theme.spacing(pageGap.comfortable || sectionGap.comfortable || 2)})`,
                paddingBlock:
                  `var(--app-page-container-padding-block, ${theme.spacing(pageGap.comfortable || sectionGap.comfortable || 2)})`,
              },
              [theme.breakpoints.down("sm")]: {
                "&.app-container--public, &.app-container--dashboard": {
                  gap: theme.spacing(contextSpacing.public?.sectionGap?.compact || 1.25),
                },
                "&.app-page-container": {
                  paddingBlock:
                    `var(--app-page-container-padding-block, ${theme.spacing(pageGap.compact || sectionGap.compact || 1)})`,
                },
              },
            };
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const dialogRhythm = tokens.rhythm?.dialog || {};
            const paddingInline = dialogRhythm.contentPaddingInline || {};
            const paddingTop = dialogRhythm.contentPaddingTop || {};
            const paddingBottom = dialogRhythm.contentPaddingBottom || {};
            const contentMaxHeight = dialogRhythm.contentMaxHeight || {};

            return {
              minWidth: 0,
              minHeight: 0,
              flex: "0 1 auto",
              paddingInline: theme.spacing(paddingInline.desktop || 3),
              paddingTop: theme.spacing(paddingTop.desktop || 0.5),
              paddingBottom: theme.spacing(paddingBottom.desktop || 2.5),
              display: "grid",
              gap: theme.spacing(dialogRhythm.contentGap || 1.25),
              alignContent: "start",
              alignItems: "start",
              gridAutoRows: "max-content",
              maxHeight: contentMaxHeight.desktop || "min(74dvh, 700px)",
              overflowX: "hidden",
              overflowY: "auto",
              overscrollBehavior: "contain",
              WebkitOverflowScrolling: "touch",
              [theme.breakpoints.down("sm")]: {
                paddingInline: theme.spacing(paddingInline.mobile || 2),
                paddingTop: theme.spacing(paddingTop.mobile || 0.75),
                paddingBottom: theme.spacing(paddingBottom.mobile || 2),
                maxHeight: contentMaxHeight.mobile || "calc(100dvh - 164px)",
              },
            };
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const dialogRhythm = tokens.rhythm?.dialog || {};
            const actionPaddingInline = dialogRhythm.actionsPaddingInline || {};
            const publicContext = tokens.semantic?.contexts?.public || {};

            return {
              minWidth: 0,
              paddingInline: theme.spacing(actionPaddingInline.desktop || 3),
              paddingBlock: theme.spacing(dialogRhythm.actionsPaddingBlock || 1.25),
              paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
              gap: theme.spacing(dialogRhythm.actionGap || 1),
              flexWrap: "wrap",
              justifyContent: "flex-end",
              borderTop: `1px solid ${palette.divider}`,
              backgroundColor: `var(--dash-card-inner-bg, ${alphaColor(palette.background.paper, 0.96)})`,
              "& > *": {
                minWidth: 0,
              },
              "& .MuiButton-root": {
                minWidth: publicContext.ctaMinWidth?.desktop || 164,
              },
              [theme.breakpoints.down("sm")]: {
                paddingInline: theme.spacing(actionPaddingInline.mobile || 2),
                alignItems: "stretch",
                "& > *": {
                  width: "100%",
                },
                "& .MuiButton-root": {
                  minWidth: publicContext.ctaMinWidth?.mobile || 0,
                },
              },
            };
          },
        },
      },
      MuiTabs: {
        defaultProps: {
          variant: "scrollable",
          allowScrollButtonsMobile: true,
          scrollButtons: "auto",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);

            return {
              width: "100%",
              minWidth: 0,
              overflow: "hidden",
              borderBottom: `1px solid ${alphaColor(palette.divider, 0.82)}`,
              backgroundColor: `var(--dash-card-inner-bg, ${alphaColor(palette.background.paper, 0.62)})`,
              borderRadius: `${tokens.border.radius.lg}px ${tokens.border.radius.lg}px 0 0`,
              "&[data-app-tabs='section']": {
                marginTop: theme.spacing(1),
              },
            };
          },
          scroller: ({
            theme
          }) => {
            const tabsTokens = getAppTokens(theme).component?.tabs || {};
            return {
              width: "100%",
              minWidth: 0,
              overflowX: "auto",
              overscrollBehaviorX: "contain",
              paddingInline: theme.spacing(tabsTokens.scrollerPaddingInline || 0.5),
              scrollPaddingInline: theme.spacing(tabsTokens.scrollerScrollPaddingInline || 1.5),
            };
          },
          list: ({
            theme
          }) => {
            const tabsTokens = getAppTokens(theme).component?.tabs || {};
            return {
              minWidth: "max-content",
              flexWrap: "nowrap",
              alignItems: "stretch",
              gap: theme.spacing(tabsTokens.listGap || 0.75),
              paddingInline: theme.spacing(tabsTokens.scrollerPaddingInline || 0.5),
            };
          },
          indicator: ({
            theme
          }) => ({
            height: getAppTokens(theme).component.tabs.indicatorHeight,
            borderRadius: 999,
            backgroundColor: getPalette(theme).primary.main,
          }),
        },
      },
      MuiTab: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const tabMinHeight = resolveRhythmTabHeight(
              tokens,
              APP_THEME_TOKENS.density.default,
              tokens.component.tabs.tabMinHeight
            );

            return {
              minHeight: tabMinHeight,
              minWidth: "max-content",
              paddingInline: theme.spacing(1.5),
              borderRadius: `${tokens.border.radius.sm}px ${tokens.border.radius.sm}px 0 0`,
              textTransform: "none",
              fontWeight: 700,
              whiteSpace: "nowrap",
              textOverflow: "clip",
              border: `1px solid ${alphaColor(palette.divider, 0.02)}`,
              color: palette.text.secondary,
              "&.Mui-selected": {
                color: palette.text.primary,
                borderColor: alphaColor(palette.primary.main, 0.4),
                borderBottomColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
              },
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                borderColor: alphaColor(palette.primary.main, 0.26),
              },
              ...createFocusVisibleRingSx(),
              ...applyDarkStyles(theme, {
                "&.Mui-selected": {
                  borderBottomColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
                },
              }),
            };
          },
        },
      },
      MuiToggleButtonGroup: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            return {
              borderRadius: tokens.border.radius.md,
              border: `1px solid ${alphaColor(palette.divider, 0.84)}`,
              padding: 2,
              gap: 4,
              backgroundColor: `var(--dash-card-inner-bg, ${alphaColor(palette.background.paper, 0.9)})`,
              ...applyDarkStyles(theme, {
                borderColor: alphaColor(palette.divider, 0.92),
                backgroundColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
              }),
            };
          },
          grouped: {
            border: 0,
            margin: 0,
            "&:not(:first-of-type)": {
              marginLeft: 0,
              borderLeft: 0,
            },
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            return {
              textTransform: "none",
              fontWeight: 700,
              minHeight: resolveRhythmControlHeight(
                tokens,
                APP_THEME_TOKENS.density.default,
                tokens.rhythm?.controls?.compact || 40
              ) - 4,
              borderRadius: tokens.border.radius.sm,
              border: `1px solid ${alphaColor(palette.divider, 0.02)}`,
              color: palette.text.secondary,
              "&.Mui-selected": {
                color: palette.text.primary,
                borderColor: alphaColor(palette.primary.main, 0.54),
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
              },
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              ...createFocusVisibleRingSx(),
              ...applyDarkStyles(theme, {
                "&.Mui-selected": {
                  borderColor: alphaColor(palette.primary.main, 0.64),
                  backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                },
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              }),
            };
          },
        },
      },
      MuiTable: {
        defaultProps: {
          size: "small",
        },
      },
      MuiToolbar: {
        defaultProps: {
          variant: APP_THEME_TOKENS.density[APP_THEME_TOKENS.density.default].toolbarVariant,
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);

            return {
              width: "100%",
              minWidth: 0,
              overflowX: "auto",
              overscrollBehaviorX: "contain",
              borderRadius: tokens.border.radius.xl,
              border: `1px solid var(--dash-surface-panel-border, ${alphaColor(palette.divider, 0.84)})`,
              backgroundColor:
                `var(--dash-table-bg, ${alphaColor(palette.background.paper, 0.95)})`,
              backgroundImage: "none",
              boxShadow: "none",
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-table-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              }),
            };
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          fullWidth: true,
          variant: APP_THEME_TOKENS.component.textField.defaultVariant,
          size: APP_THEME_TOKENS.density[APP_THEME_TOKENS.density.default].textFieldSize,
          margin: "dense",
        },
        variants: [
          {
            props: { size: "small" },
            style: {
              "& .MuiInputBase-root": {
                minHeight: "40px",
              },
            },
          },
          {
            props: { size: "medium" },
            style: {
              "& .MuiInputBase-root": {
                minHeight: "44px",
              },
            },
          },
          {
            props: { color: "error" },
            style: {
              "& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "var(--mui-palette-error-main)",
              },
            },
          },
        ],
      },
      MuiFormControl: {
        defaultProps: {
          margin: "dense",
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: ({ theme }) => {
            const palette = getPalette(theme);

            return {
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              },
              "&.Mui-focused": {
                color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              },
              "&.Mui-error": {
                color: palette.text.primary,
              },
            };
          },
          input: ({ theme }) => {
            const palette = getPalette(theme);

            return {
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              caretColor: palette.primary.main,
              "&::placeholder": {
                color: "var(--dash-input-placeholder, var(--mui-palette-text-secondary))",
                opacity: 1,
              },
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
                WebkitTextFillColor: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
                opacity: 1,
              },
              "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus": {
                caretColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
                WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
                WebkitBoxShadow:
                  "0 0 0 100px var(--dash-input-bg, var(--mui-palette-background-paper)) inset",
                transition: "background-color 9999s ease-out 0s, color 9999s ease-out 0s",
              },
            };
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            padding: 10,
          },
        },
      },
      MuiOutlinedInput: {
        defaultProps: {
          margin: "dense",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const inputTokens = resolveComponentStates(theme).input;
            const smallHeight = resolveRhythmControlHeight(
              tokens,
              "compact",
              APP_THEME_TOKENS.rhythm.controls.compact
            );
            const mediumHeight = resolveRhythmControlHeight(
              tokens,
              "standard",
              APP_THEME_TOKENS.rhythm.controls.standard
            );

            return {
              minHeight: mediumHeight,
              borderRadius: inputTokens.radius,
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              backgroundColor:
                `var(--dash-input-bg, ${alphaColor(palette.background.paper, inputTokens.state.backgroundOpacity)})`,
              transition: inputTokens.transition,
              "&.MuiInputBase-sizeSmall": {
                minHeight: smallHeight,
              },
              "&.MuiInputBase-sizeMedium": {
                minHeight: mediumHeight,
              },
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: alphaColor(palette.divider, inputTokens.state.borderOpacity),
              },
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: alphaColor(palette.primary.main, inputTokens.state.borderHoverOpacity),
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: palette.primary.main,
                borderWidth: inputTokens.borderWidthFocus,
              },
              "& input, & textarea, & select, & .MuiInputBase-input, & .MuiSelect-select": {
                color: "var(--dash-input-text, var(--mui-palette-text-primary))",
                caretColor: palette.primary.main,
                "&::placeholder": {
                  color: "var(--dash-input-placeholder, var(--mui-palette-text-secondary))",
                  opacity: 1,
                },
              },
              "& input:-webkit-autofill, & input:-webkit-autofill:hover, & input:-webkit-autofill:focus, & textarea:-webkit-autofill, & textarea:-webkit-autofill:hover, & textarea:-webkit-autofill:focus, & select:-webkit-autofill, & select:-webkit-autofill:hover, & select:-webkit-autofill:focus": {
                borderRadius: "inherit",
                caretColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
                WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
                WebkitBoxShadow:
                  "0 0 0 100px var(--dash-input-bg, var(--mui-palette-background-paper)) inset",
                transition: "background-color 9999s ease-out 0s, color 9999s ease-out 0s",
              },
              "&.Mui-readOnly, & input[readonly], & textarea[readonly]": {
                cursor: "default",
              },
              "&.Mui-readOnly": {
                backgroundColor:
                  "var(--dash-input-readonly-bg, var(--mui-palette-background-paper))",
              },
              "&:has(input[readonly]), &:has(textarea[readonly])": {
                backgroundColor:
                  "var(--dash-input-readonly-bg, var(--mui-palette-background-paper))",
              },
              "&.Mui-readOnly .MuiOutlinedInput-notchedOutline": {
                borderColor: "var(--dash-border-color, var(--mui-palette-divider))",
              },
              "&:has(input[readonly]) .MuiOutlinedInput-notchedOutline, &:has(textarea[readonly]) .MuiOutlinedInput-notchedOutline": {
                borderColor: "var(--dash-border-color, var(--mui-palette-divider))",
              },
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
                backgroundColor: "var(--dash-disabled-bg, var(--mui-palette-action-disabledBackground))",
              },
              "&.Mui-disabled input, &.Mui-disabled textarea, &.Mui-disabled select, &.Mui-disabled .MuiSelect-select": {
                WebkitTextFillColor: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              },
              "&.Mui-disabled .MuiOutlinedInput-notchedOutline": {
                borderColor:
                  "color-mix(in srgb, var(--dash-border-color, var(--mui-palette-divider)) 72%, var(--dash-disabled-bg, var(--mui-palette-action-disabledBackground)))",
              },
              ...createFocusVisibleRingSx({ selector: "&.Mui-focused" }),
              ...applySolidSurfacesOnMobileTablet(theme, {
                backgroundColor: "var(--dash-input-bg, var(--mui-palette-background-paper))",
                boxShadow: "none",
              }),
              ...applyDarkStyles(theme, {
                backgroundColor:
                  `var(--dash-input-bg, ${alphaColor(palette.background.paper, inputTokens.state.backgroundOpacityDark)})`,
                [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                  backgroundColor: "var(--dash-input-bg, var(--mui-palette-background-paper))",
                },
              }),
            };
          },
        },
      },
      MuiInputLabel: {
        defaultProps: {
          margin: "dense",
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              fontWeight: 600,
              color: "var(--dash-input-label, var(--mui-palette-text-secondary))",
              "&.Mui-focused": {
                color: palette.primary.main,
              },
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              },
              "&.Mui-error": {
                color: palette.error.main,
              },
            };
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
            "&:focus": {
              backgroundColor: "transparent",
            },
            "&.Mui-disabled": {
              color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              WebkitTextFillColor: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
            },
            "&:-webkit-autofill, &:-webkit-autofill:hover, &:-webkit-autofill:focus": {
              WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
              WebkitBoxShadow:
                "0 0 0 100px var(--dash-input-bg, var(--mui-palette-background-paper)) inset",
            },
          },
          icon: {
            color: "var(--dash-input-label, var(--mui-palette-text-secondary))",
            "&.Mui-disabled": {
              color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
            },
            ".Mui-disabled &": {
              color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          root: {
            "& .MuiInputBase-input": {
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
              "&::placeholder": {
                color: "var(--dash-input-placeholder, var(--mui-palette-text-secondary))",
                opacity: 1,
              },
            },
            "& .MuiAutocomplete-popupIndicator, & .MuiAutocomplete-clearIndicator": {
              color: "var(--dash-input-label, var(--mui-palette-text-secondary))",
            },
          },
          paper: ({ theme }) => createFloatingPaperSurfaceSx(theme),
          listbox: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
          },
          option: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            '&[aria-selected="true"]': {
              backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
            },
            '&[aria-selected="true"].Mui-focused, &.Mui-focused': {
              backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
            },
            "&.Mui-disabled": {
              color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              opacity: 1,
            },
          },
          noOptions: {
            color: "var(--dash-input-helper, var(--mui-palette-text-secondary))",
          },
          loading: {
            color: "var(--dash-input-helper, var(--mui-palette-text-secondary))",
          },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              fontWeight: 700,
              color: "var(--dash-input-label, var(--mui-palette-text-secondary))",
              "&.Mui-focused": {
                color: palette.primary.main,
              },
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
              },
            };
          },
        },
      },
      MuiMenu: {
        defaultProps: {
          disablePortal: true,
          disableScrollLock: true,
          slotProps: {
            backdrop: {
              invisible: true,
            },
          },
        },
        styleOverrides: {
          paper: ({
            theme
          }) => ({
            ...createFloatingPaperSurfaceSx(theme),
            backgroundImage: "none",
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
          }),
          list: {
            backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: ({ theme }) => {
            const tokens = getAppTokens(theme);

            return {
              minHeight: tokens.touch.minTarget,
              borderRadius: tokens.border.radius.sm,
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              "&.Mui-selected": {
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              },
              "&.Mui-disabled": {
                color: "var(--dash-disabled-text, var(--mui-palette-text-disabled))",
                opacity: 1,
              },
            };
          },
        },
      },
      MuiPopover: {
        defaultProps: {
          disablePortal: true,
          disableScrollLock: true,
          slotProps: {
            backdrop: {
              invisible: true,
            },
          },
        },
        styleOverrides: {
          paper: ({
            theme
          }) => ({
            ...createFloatingPaperSurfaceSx(theme),
            backgroundImage: "none",
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
          }),
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              backgroundColor: `color-mix(in srgb, ${palette.common.black} 78%, ${palette.background.default})`,
              ...applyDarkStyles(theme, {
                backgroundColor: `color-mix(in srgb, ${palette.common.black} 84%, ${palette.background.default})`,
              }),
              ...applySolidSurfacesOnMobileTablet(theme, {
                backgroundColor: "var(--dash-bg, var(--mui-palette-background-default))",
              }),
              "&.MuiBackdrop-invisible": {
                backgroundColor: "transparent",
              },
            };
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: ({
            theme
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);

            return {
              borderRadius: tokens.border.radius.sm,
              border: `1px solid ${alphaColor(palette.divider, 0.9)}`,
              backgroundColor: `var(--dash-menu-bg, ${alphaColor(palette.background.paper, 0.98)})`,
              color: palette.text.primary,
              boxShadow: tokens.surface.elevation.level1,
              ...applySolidSurfacesOnMobileTablet(theme, {
                backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              }),
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                boxShadow: "var(--dash-shadow-soft)",
                [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                  backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                  boxShadow: "none",
                },
              }),
            };
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              fontWeight: 700,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              fontSize: "0.72rem",
              color: palette.text.secondary,
              borderBottomColor: alphaColor(palette.divider, 0.94),
              backgroundColor:
                `var(--dash-card-inner-bg, ${alphaColor(palette.primary.main, 0.08)})`,
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
              }),
            };
          },
          body: ({
            theme
          }) => {
            const palette = getPalette(theme);

            return {
              borderBottomColor: alphaColor(palette.divider, 0.82),
              color: palette.text.primary,
            };
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            return {
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              "&.Mui-selected, &[aria-selected='true']": {
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                boxShadow: "inset 3px 0 0 var(--mui-palette-primary-main)",
              },
              ...applyDarkStyles(theme, {
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              }),
            };
          },
        },
      },
      MuiTablePagination: {
        defaultProps: {
          slotProps: {
            select: {
              MenuProps: {
                disablePortal: false,
                disableScrollLock: true,
                slotProps: {
                  backdrop: {
                    invisible: true,
                  },
                  paper: {
                    sx: {
                      backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                      backgroundImage: "none",
                      border: "1px solid var(--dash-border, var(--mui-palette-divider))",
                      boxShadow: "var(--dash-shadow-float)",
                      color: "var(--dash-input-text, var(--mui-palette-text-primary))",
                    },
                  },
                  list: {
                    sx: {
                      backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                      color: "var(--dash-input-text, var(--mui-palette-text-primary))",
                      paddingBlock: 0.5,
                      "& .MuiMenuItem-root": {
                        color: "var(--dash-input-text, var(--mui-palette-text-primary))",
                        "&:hover": {
                          backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                        },
                        "&.Mui-selected": {
                          backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                          "&:hover": {
                            backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            menuItem: {
              disableRipple: true,
            },
          },
        },
        styleOverrides: {
          root: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
          },
          toolbar: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
          },
          selectLabel: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            fontWeight: 700,
          },
          displayedRows: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            fontWeight: 700,
          },
          select: {
            color: "var(--dash-input-text, var(--mui-palette-text-primary))",
            WebkitTextFillColor: "var(--dash-input-text, var(--mui-palette-text-primary))",
            "&:focus": {
              backgroundColor: "transparent",
            },
          },
          selectIcon: {
            color: "var(--dash-input-label, var(--mui-palette-text-secondary))",
          },
          menuItem: ({ theme }) => {
            const tokens = getAppTokens(theme);

            return {
              minHeight: Math.max(36, tokens.rhythm?.controls?.compact || 40),
              borderRadius: tokens.border.radius.sm,
              color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              "&.Mui-selected": {
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              },
            };
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const progressTokens = tokens.component?.progress || {};

            return {
              borderRadius: progressTokens.radius || 999,
              "&.dashboard-progress": {
                marginTop: theme.spacing(1),
                height: `${progressTokens.trackHeight || 9}px`,
                background:
                  "color-mix(in srgb, var(--dash-surface-2) 74%, var(--dash-surface-1))",
              },
            };
          },
          bar: {
            borderRadius: "inherit",
            background:
              "linear-gradient(90deg, var(--mui-palette-primary-main), var(--mui-palette-secondary-main))",
          },
        },
      },
      MuiSnackbar: {
        defaultProps: {
          anchorOrigin: { vertical: "bottom", horizontal: "right" },
        },
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const mobileSnackbarStyles = {
              left: theme.spacing(tokens.spacing.compact),
              right: theme.spacing(tokens.spacing.compact),
              bottom: `calc(${theme.spacing(tokens.spacing.micro)} + env(safe-area-inset-bottom, 0px))`,
            };
            return {
              [theme.breakpoints.down("sm")]: mobileSnackbarStyles,
            };
          },
          anchorOriginBottomRight: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            const mobileSnackbarStyles = {
              left: theme.spacing(tokens.spacing.compact),
              right: theme.spacing(tokens.spacing.compact),
              bottom: `calc(${theme.spacing(tokens.spacing.micro)} + env(safe-area-inset-bottom, 0px))`,
            };
            return {
              [theme.breakpoints.down("sm")]: mobileSnackbarStyles,
            };
          },
          anchorOriginBottomCenter: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            return {
              [theme.breakpoints.down("sm")]: {
                left: theme.spacing(tokens.spacing.compact),
                right: theme.spacing(tokens.spacing.compact),
              },
            };
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: ({
            theme
          }) => {
            const tokens = getAppTokens(theme);
            return {
              borderRadius: tokens.border.radius.lg,
              border: `1px solid ${alphaColor(getPalette(theme).divider, 0.88)}`,
            };
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: ({
            theme
          }) => ({
            borderRadius: getAppTokens(theme).border.radius.sm,
          }),
        },
      },
      MuiDataGrid: {
        defaultProps: {
          disableColumnMenu: true,
          rowBufferPx: 240,
          columnBufferPx: 180,
        },
        styleOverrides: {
          root: ({
            theme,
          }: {
            theme: Theme;
          }) => {
            const palette = getPalette(theme);
            const tokens = getAppTokens(theme);
            const dataGridTokens = tokens.component?.dataGrid || {};

            return {
              contain: "layout style paint",
              borderRadius: tokens.border.radius.xl,
              borderColor: `var(--dash-surface-panel-border, ${alphaColor(palette.divider, 0.9)})`,
              backgroundColor:
                `var(--dash-table-bg, ${alphaColor(palette.background.paper, 0.97)})`,
              backgroundImage: "none",
              "--DataGrid-overlayHeight": `${dataGridTokens.overlayHeight || 172}px`,
              boxShadow: "none",
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
                outline: "none",
              },
              "& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus-within": {
                outline: "2px solid var(--dash-card-bg, var(--mui-palette-background-paper))",
                boxShadow:
                  "inset 0 0 0 2px var(--mui-palette-primary-main), inset 0 0 0 5px color-mix(in srgb, var(--mui-palette-primary-main) 24%, var(--mui-palette-background-default))",
              },
              "& .MuiDataGrid-toolbarContainer": {
                minWidth: 0,
                flexWrap: "wrap",
                gap: theme.spacing(dataGridTokens.toolbarGap || 1),
                padding: theme.spacing(1, 1.25),
                borderBottom: "1px solid var(--dash-border-soft, var(--mui-palette-divider))",
                backgroundColor:
                  "color-mix(in srgb, var(--dash-table-bg, var(--mui-palette-background-paper)) 86%, var(--dash-selected-bg, var(--mui-palette-action-selected)))",
              },
              "& .MuiDataGrid-toolbarContainer > *": {
                minWidth: 0,
              },
              "& .MuiDataGrid-toolbarContainer .MuiFormControl-root:first-of-type": {
                flex: "1 1 16rem",
                maxWidth: "28rem",
              },
              "& .MuiDataGrid-toolbarContainer .MuiButton-root": {
                minHeight: tokens.rhythm?.controls?.compact || 40,
              },
              "& .MuiDataGrid-footerContainer": {
                backgroundColor: "var(--dash-table-bg, var(--mui-palette-background-paper))",
                borderTopColor: "var(--dash-border, var(--mui-palette-divider))",
                color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              },
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor:
                  "color-mix(in srgb, var(--dash-table-bg, var(--mui-palette-background-paper)) 82%, var(--dash-selected-bg, var(--mui-palette-action-selected)))",
                borderBottomColor: "var(--dash-border-strong)",
              },
              "& .MuiDataGrid-columnHeaderTitle": {
                fontWeight: 750,
                letterSpacing: "0.025em",
              },
              "& .MuiDataGrid-row": {
                borderBottom: "1px solid var(--dash-border-soft)",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              "& .MuiDataGrid-row.Mui-selected, & .MuiDataGrid-row.Mui-selected:hover": {
                backgroundColor: "var(--dash-selected-bg, var(--mui-palette-action-selected))",
                boxShadow: "inset 3px 0 0 var(--mui-palette-primary-main)",
              },
              "& .MuiDataGrid-panel, & .MuiDataGrid-menu": {
                backgroundColor: "var(--dash-menu-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                color: "var(--dash-input-text, var(--mui-palette-text-primary))",
              },
              ...applySolidSurfacesOnMobileTablet(theme, {
                backgroundColor: "var(--dash-table-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              }),
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-table-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
                [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                  backgroundColor: "var(--dash-table-bg, var(--mui-palette-background-paper))",
                  boxShadow: "none",
                },
              }),
            };
          },
          columnHeaders: ({
            theme,
          }: {
            theme: Theme;
          }) => {
            const palette = getPalette(theme);

            return {
              backgroundColor: `var(--dash-card-inner-bg, ${alphaColor(palette.primary.main, 0.13)})`,
              borderBottom: `1px solid ${alphaColor(palette.divider, 0.9)}`,
              ...applyDarkStyles(theme, {
                backgroundColor: "var(--dash-card-inner-bg, var(--mui-palette-background-paper))",
              }),
            };
          },
          cell: ({
            theme,
          }: {
            theme: Theme;
          }) => {
            const palette = getPalette(theme);

            return {
              borderBottomColor: alphaColor(palette.divider, 0.75),
            };
          },
          row: ({
            theme,
          }: {
            theme: Theme;
          }) => {
            return {
              "&:hover": {
                backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
              },
              ...applyDarkStyles(theme, {
                "&:hover": {
                  backgroundColor: "var(--dash-hover-bg, var(--mui-palette-action-hover))",
                },
              }),
            };
          },
        },
      },
  };
}


