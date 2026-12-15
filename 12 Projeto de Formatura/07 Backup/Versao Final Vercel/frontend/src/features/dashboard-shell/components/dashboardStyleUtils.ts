import type { Theme } from "@/shared/ui/mui/styles";
import {
  getPublicBrandAvatarSx,
  getPublicBrandLinkSx,
  getPublicBrandTitleSx,
} from "@/shared/ui/public/publicUi";

const SHARED_ICON_BUTTON_TRANSITION =
  "background-color var(--dash-transition-standard), border-color var(--dash-transition-standard), box-shadow var(--dash-transition-standard)";
const SHARED_NAV_ITEM_TRANSITION =
  "background-color var(--dash-transition-standard), border-color var(--dash-transition-standard), color var(--dash-transition-standard), box-shadow var(--dash-transition-standard)";

export const dashboardFocusRingSx = {
  "&:focus-visible": {
    outline: 0,
    boxShadow: "var(--dash-focus-ring), var(--dash-focus-ring-soft)",
  },
};

export const dashboardHeaderIconButtonSx = {
  minWidth: "var(--dash-control-min-height)",
  minHeight: "var(--dash-control-min-height)",
  border: "1px solid",
  borderColor: "var(--dash-border-color)",
  background: "var(--dash-surface-2)",
  borderRadius: "var(--dash-radius-md)",
  transition: SHARED_ICON_BUTTON_TRANSITION,
  "&:hover": {
    borderColor: "var(--dash-border-strong)",
    background: "var(--dash-hover-bg)",
    boxShadow: "none",
  },
  ...dashboardFocusRingSx,
};

export const dashboardDangerIconButtonSx = {
  "&:hover": {
    background: "var(--dash-hover-bg)",
    borderColor: "color-mix(in srgb, var(--mui-palette-error-main) 52%, var(--dash-border-strong))",
    boxShadow: "none",
  },
};

export const dashboardQuickActionsToggleSx = {
  mt: "calc(var(--dash-space-2xs) * -0.5)",
  ...dashboardHeaderIconButtonSx,
};

export const dashboardSidebarDrawerPaperSx = {
  boxSizing: "border-box",
  borderRight: "1px solid",
  borderColor: "var(--dash-border-color)",
  backgroundColor: "var(--dash-sidebar-bg)",
  backgroundImage: "none",
  boxShadow: "var(--dash-shadow-soft)",
};

export const dashboardNavContentSx = {
  minHeight: "100%",
};

export const dashboardNavToolbarSx = {
  minHeight: "var(--dash-toolbar-min-height)",
  borderBottom: "1px solid color-mix(in srgb, var(--dash-border-color) 82%, var(--dash-surface-1))",
  paddingInline: {
    xs: 1,
    sm: 1.25,
    md: 1.5,
  },
  paddingBlock: 1,
  alignItems: "center",
};

export const dashboardNavBrandSx = (theme: Theme) => {
  return {
    ...getPublicBrandLinkSx(theme),
    maxWidth: "100%",
    width: "fit-content",
    minWidth: 0,
    gap: {
      xs: 0.75,
      sm: 1,
      md: 0.75,
    },
    px: {
      xs: 0.75,
      sm: 1,
      md: 0.75,
    },
    py: {
      xs: 0.25,
      sm: 0.5,
      md: 0.75,
    },
    minHeight: {
      xs: 38,
      sm: 40,
      md: 44,
    },
    borderColor: "var(--dash-border-color)",
    backgroundColor: "var(--dash-card-bg)",
    backgroundImage: "none",
    boxShadow: "none",
    "&:hover": {
      borderColor: "var(--dash-border-strong)",
      backgroundColor: "var(--dash-hover-bg)",
      boxShadow: "none",
    },
  };
};

export const dashboardNavAvatarSx = (theme: Theme) => ({
  ...getPublicBrandAvatarSx(theme),
  width: {
    xs: 28,
    sm: 30,
    md: 34,
  },
  height: {
    xs: 28,
    sm: 30,
    md: 34,
  },
  borderColor: "var(--dash-border-color)",
  boxShadow: "none",
  flexShrink: 0,
});

export const dashboardNavBrandTitleSx = (theme: Theme) => ({
  ...getPublicBrandTitleSx(theme),
  fontSize: {
    xs: "1rem",
    sm: "1.05rem",
    md: "1.2rem",
  },
  letterSpacing: 0,
  lineHeight: 1.05,
});

export const dashboardNavListSx = {
  pt: 1.5,
  px: 1.25,
  pb: 2,
  display: "grid",
  gap: 1,
};

export const dashboardNavItemSx = {
  position: "relative",
  minHeight: 48,
  px: 2,
  py: 1.25,
  borderRadius: "var(--dash-radius-lg)",
  border: "1px solid transparent",
  color: "var(--mui-palette-text-secondary)",
  alignItems: "center",
  transition: SHARED_NAV_ITEM_TRANSITION,
  "&:hover": {
    borderColor: "var(--dash-border-soft)",
    background: "var(--dash-hover-bg)",
  },
  "&.active": {
    color: "var(--mui-palette-text-primary)",
    borderColor: "var(--dash-border-strong)",
    background: "var(--dash-selected-bg)",
    boxShadow: "inset 3px 0 0 var(--mui-palette-primary-main)",
  },
  "& .MuiListItemText-root": {
    margin: 0,
  },
  "& .MuiListItemText-primary": {
    fontSize: "0.95rem",
    fontWeight: 680,
    lineHeight: 1.25,
    letterSpacing: "0.005em",
  },
  "&.active .MuiListItemText-primary": {
    fontWeight: 760,
  },
  ...dashboardFocusRingSx,
};

export const dashboardSpeedDialSx = {
  zIndex: (theme: Theme) => theme.zIndex.drawer + 1,
  "& .MuiFab-primary:focus-visible, & .MuiSpeedDialAction-fab:focus-visible": {
    outline: 0,
    boxShadow: "var(--dash-focus-ring), var(--dash-focus-ring-soft)",
  },
};
