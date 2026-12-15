import { ResponsiveSurfacePolicy } from "@/shared/types/uiSystemContracts";
import {
  alphaColor,
  applyDarkStyles,
  applySolidSurfacesOnMobileTablet,
  getAppTokens,
  getPalette,
} from "@/theme/runtime";
import type { Components, Theme } from "@mui/material/styles";

export function createLayoutSurfaceComponentOverrides(): Components<Theme> {
  return {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: "inherit",
      },
      styleOverrides: {
        root: ({ theme }) => {
          const palette = getPalette(theme);

          return {
            borderBottom: `1px solid ${alphaColor(palette.divider, 0.9)}`,
            backgroundColor: `var(--dash-header-bg, ${alphaColor(palette.background.paper, 0.86)})`,
            ...applySolidSurfacesOnMobileTablet(theme, {
              backgroundColor: "var(--dash-header-bg, var(--mui-palette-background-paper))",
              backgroundImage: "none",
            }),
            ...applyDarkStyles(theme, {
              backgroundColor: `var(--dash-header-bg, ${alphaColor(palette.background.paper, 0.96)})`,
              [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                backgroundColor: "var(--dash-header-bg, var(--mui-palette-background-paper))",
              },
            }),
          };
        },
      },
    },
    MuiDrawer: {
      defaultProps: {
        ModalProps: {
          keepMounted: true,
        },
      },
      styleOverrides: {
        paper: ({ theme }) => {
          const palette = getPalette(theme);
          const tokens = getAppTokens(theme);

          return {
            borderColor: "var(--dash-border-color, var(--mui-palette-divider))",
            backgroundColor: "var(--dash-sidebar-bg, var(--mui-palette-background-paper))",
            backgroundImage:
              `linear-gradient(168deg, var(--dash-sidebar-bg, ${palette.background.paper}), ${alphaColor(palette.primary.main, 0.08)})`,
            borderTopRightRadius: tokens.border.radius.panel,
            borderBottomRightRadius: tokens.border.radius.panel,
            boxShadow: tokens.surface.elevation.level3,
            ...applySolidSurfacesOnMobileTablet(theme, {
              backgroundColor: "var(--dash-sidebar-bg, var(--mui-palette-background-paper))",
              backgroundImage: "none",
              borderRadius: 0,
              borderTopRightRadius: 0,
              borderBottomRightRadius: 0,
              borderTopLeftRadius: 0,
              borderBottomLeftRadius: 0,
              boxShadow: "none",
            }),
            ...applyDarkStyles(theme, {
              backgroundColor: "var(--dash-sidebar-bg, var(--mui-palette-background-paper))",
              backgroundImage:
                "linear-gradient(166deg, var(--dash-sidebar-bg, var(--mui-palette-background-paper)), var(--dash-surface-bg, var(--mui-palette-background-default)))",
              boxShadow: "var(--dash-shadow-soft)",
              [theme.breakpoints.down(ResponsiveSurfacePolicy.solidUntil)]: {
                backgroundColor: "var(--dash-sidebar-bg, var(--mui-palette-background-paper))",
                backgroundImage: "none",
                boxShadow: "none",
              },
            }),
          };
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  };
}
