import type { SxProps, Theme } from "@mui/material/styles";
import { getAppTokens } from "@/theme/runtime";
import { getSharedBrandLinkBaseSx } from "@/shared/ui/system/brandLinkStyles";
import type { PublicShellVariant } from "@/shared/ui/public/publicShell.constants";

type PublicAuthCardOptions = {
  width?: string | number;
  sx?: SxProps<Theme>;
};

export function getPublicUi(theme: Theme) {
  return getAppTokens(theme).public;
}

export function getPublicMarketingUi(theme: Theme) {
  return getPublicUi(theme).marketing || {};
}

function toPixelRadius(value: string | number): string | number {
  return typeof value === "number" ? `${value}px` : value;
}

function getSemanticSpacingSteps(theme: Theme) {
  const scale = getAppTokens(theme).semantic.spacing.scale;
  return {
    xxs: scale.xxs / 8,
    xs: scale.xs / 8,
    sm: scale.sm / 8,
    md: scale.md / 8,
    lg: scale.lg / 8,
    xl: scale.xl / 8,
  };
}

export function getPublicFocusRingSx() {
  return {
    "&:focus-visible": {
      outline: 0,
      boxShadow: "var(--app-focus-ring), var(--app-focus-ring-soft)",
    },
  };
}

export function getPublicShellRootSx(
  theme: Theme,
  variant: PublicShellVariant = "default"
) {
  const ui = getPublicUi(theme);
  const isLanding = variant === "landing";
  const isAuth = variant === "auth";
  const marketing = getPublicMarketingUi(theme);

  return {
    minHeight: "100vh",
    "@supports (height: 1dvh)": {
      minHeight: "100dvh",
    },
    width: "100%",
    maxWidth: "100%",
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    overflowX: "hidden",
    backgroundColor: isLanding || isAuth
      ? marketing.shell?.pageSolid
      : { xs: ui.surface.pageSolid, lg: ui.surface.pageSolid },
    backgroundImage: isLanding || isAuth
      ? marketing.shell?.pageBackground
      : { xs: "none", lg: ui.surface.pageDesktop },
  };
}

export function getPublicHeaderSx(
  theme: Theme,
  variant: PublicShellVariant = "default"
) {
  const ui = getPublicUi(theme);
  const isLanding = variant === "landing";
  const isAuth = variant === "auth";
  const marketing = getPublicMarketingUi(theme);

  return {
    top: 0,
    backgroundColor: ui.surface.headerSolid,
    backgroundImage: isLanding || isAuth
      ? marketing.shell?.headerBackground
      : { xs: "none", lg: ui.surface.headerDesktop },
    borderBottom: "1px solid",
    borderColor: isLanding || isAuth ? ui.borderColor.soft : ui.borderColor.subtle,
    boxShadow:
      isLanding || isAuth ? marketing.shell?.headerShadow : { xs: "none", lg: ui.shadow.header },
    backdropFilter: isLanding || isAuth ? "blur(16px) saturate(135%)" : "none",
    WebkitBackdropFilter: isLanding || isAuth ? "blur(16px) saturate(135%)" : "none",
  };
}

export function getPublicBrandLinkSx(
  theme: Theme,
  variant: PublicShellVariant = "default"
) {
  const ui = getPublicUi(theme);
  const base = getSharedBrandLinkBaseSx(theme);
  const isLanding = variant === "landing";
  const isAuth = variant === "auth";

  return {
    ...base,
    minWidth: { xs: 0, md: "auto" },
    flex: { xs: "0 1 auto", md: "0 0 auto" },
    maxWidth: { xs: "calc(100% - 56px)", sm: "calc(100% - 64px)", md: "none" },
    borderRadius: toPixelRadius(ui.radius.md),
    borderColor: ui.borderColor.soft,
    backgroundColor:
      isLanding || isAuth
        ? "var(--mui-palette-background-paper)"
        : { xs: ui.surface.brandSolid, lg: ui.surface.brandSolid },
    backgroundImage: isLanding || isAuth ? "none" : { xs: "none", lg: ui.surface.brandDesktop },
    boxShadow: isLanding || isAuth ? "none" : { xs: "none", lg: ui.shadow.brand },
    "&:hover": {
      ...(base["&:hover"] || {}),
      borderColor: ui.borderColor.strong,
      boxShadow: isLanding || isAuth ? "none" : { xs: "none", lg: ui.shadow.brandHover },
    },
    ...getPublicFocusRingSx(),
  };
}

export function getPublicBrandAvatarSx(theme: Theme) {
  const ui = getPublicUi(theme);

  return {
    width: 34,
    height: 34,
    borderRadius: theme.spacing(0.75),
    border: "1px solid",
    borderColor: ui.borderColor.soft,
    boxShadow: "none",
    [theme.breakpoints.up("sm")]: {
      width: 36,
      height: 36,
    },
    [theme.breakpoints.up("lg")]: {
      boxShadow: ui.shadow.avatar,
    },
  };
}

export function getPublicBrandTitleSx(theme: Theme) {
  return {
    lineHeight: 1.08,
    letterSpacing: "-0.02em",
    color: "var(--mui-palette-text-primary)",
    [theme.breakpoints.down("sm")]: {
      fontSize: "1.2rem",
    },
  };
}

export function getPublicNavButtonSx(
  theme: Theme,
  isActive: boolean,
  variant: PublicShellVariant = "default"
) {
  const ui = getPublicUi(theme);
  const touchTokens = getAppTokens(theme).touch || {};
  const isLanding = variant === "landing";
  const isAuth = variant === "auth";
  return {
    minHeight: touchTokens.minTarget || 44,
    px: 2,
    borderRadius: toPixelRadius(ui.radius.md),
    border: "1px solid",
    borderColor: isActive
      ? ui.borderColor.soft
      : isLanding || isAuth
        ? "transparent"
        : ui.borderColor.subtle,
    backgroundColor: isActive
      ? "color-mix(in srgb, var(--mui-palette-primary-main) 14%, var(--mui-palette-background-paper))"
      : isLanding || isAuth
        ? "transparent"
        : "background.paper",
    color: isActive ? "text.primary" : "text.secondary",
    fontWeight: isActive ? 700 : 600,
    transition: ui.transition.smooth,
    "&:hover": {
      backgroundColor:
        "color-mix(in srgb, var(--mui-palette-primary-main) 12%, var(--mui-palette-background-paper))",
      borderColor: ui.borderColor.soft,
      color: "text.primary",
    },
    ...getPublicFocusRingSx(),
  };
}

export function getPublicDesktopAuthButtonBaseSx(theme: Theme) {
  const ui = getPublicUi(theme);
  const touchTokens = getAppTokens(theme).touch || {};
  return {
    minHeight: touchTokens.minTarget || 44,
    borderRadius: toPixelRadius(ui.radius.md),
    fontWeight: 700,
    transition: ui.transition.smooth,
    ...getPublicFocusRingSx(),
  };
}

export function getPublicMobileToggleSx(theme: Theme) {
  const ui = getPublicUi(theme);
  const touchTokens = getAppTokens(theme).touch || {};
  return {
    minWidth: touchTokens.minTarget || 44,
    minHeight: touchTokens.minTarget || 44,
    flexShrink: 0,
    border: "1px solid",
    borderColor: ui.borderColor.soft,
    borderRadius: toPixelRadius(ui.radius.md),
    backgroundColor: ui.surface.headerSolid,
    boxShadow: "none",
    ...getPublicFocusRingSx(),
  };
}

export function getPublicDrawerPaperSx(theme: Theme) {
  const ui = getPublicUi(theme);
  const spacing = getSemanticSpacingSteps(theme);

  return {
    width: "min(340px, 82vw)",
    p: spacing.xs,
    gap: spacing.xs,
    borderTopRightRadius: toPixelRadius(ui.radius.xl),
    borderBottomRightRadius: toPixelRadius(ui.radius.xl),
    borderRight: "1px solid",
    borderColor: ui.borderColor.soft,
    backgroundColor: ui.surface.drawerSolid,
    backgroundImage: "none",
    boxShadow: 1,
  };
}

export function getPublicFooterSx(
  theme: Theme,
  variant: PublicShellVariant = "default"
) {
  const ui = getPublicUi(theme);
  const isLanding = variant === "landing";
  const isAuth = variant === "auth";
  const marketing = getPublicMarketingUi(theme);

  return {
    borderTop: "1px solid",
    borderColor: "divider",
    mt: "auto",
    backgroundColor: ui.surface.footerSolid,
    backgroundImage: isLanding || isAuth
      ? marketing.shell?.footerBackground
      : { xs: "none", lg: ui.surface.footerDesktop },
    boxShadow: isLanding || isAuth
      ? marketing.shell?.footerShadow
      : { xs: "none", lg: ui.shadow.footerInset },
  };
}

export function getPublicAuthSurfaceSx(theme: Theme) {
  const ui = getPublicUi(theme);
  const spacing = getSemanticSpacingSteps(theme);
  const comfortableInline = spacing.md + spacing.xxs;

  return {
    minHeight: "clamp(520px, 72vh, 900px)",
    "@supports (height: 1dvh)": {
      minHeight: "clamp(520px, 72dvh, 900px)",
    },
    display: "grid",
    placeItems: "center",
    width: "100%",
    maxWidth: "100%",
    px: { xs: spacing.sm, sm: spacing.md, md: comfortableInline },
    py: ui.spacing.authY,
    position: "relative",
    minWidth: 0,
    overflowX: "clip",
    overflowY: "visible",
    backgroundColor: { xs: "background.default", lg: ui.surface.pageSolid },
    backgroundImage: { xs: "none", lg: ui.surface.pageDesktop },
    "& > *": {
      minWidth: 0,
      width: "min(100%, 540px)",
    },
  };
}

export function getPublicAuthCardSx(theme: Theme, options: PublicAuthCardOptions = {}) {
  const ui = getPublicUi(theme);

  return {
    width: options.width || "min(540px, 100%)",
    minWidth: 0,
    position: "relative",
    zIndex: 1,
    borderRadius: toPixelRadius(ui.radius.lg),
    border: "1px solid",
    borderColor: "divider",
    boxShadow: { xs: "none", lg: ui.shadow.floating },
    background: { xs: ui.surface.authCardSolid, lg: ui.surface.authCardDesktop },
    ...(options.sx || {}),
  };
}

export function getPublicAuthCardContentSx(theme: Theme) {
  const spacing = getSemanticSpacingSteps(theme);
  const mobilePadding = spacing.md + spacing.xxs;

  return {
    display: "grid",
    gap: spacing.sm,
    p: { xs: mobilePadding, md: spacing.lg },
  };
}
