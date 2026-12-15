import type { ElementType, ReactNode } from "react";
import { useTheme } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import type { UiDensity, UiSurface } from "@/shared/types/uiSystemContracts";
import { AppBox } from "@/shared/ui/system/AppBox";
import type { AppBoxProps } from "@/shared/ui/system/AppBox";
import { composeClassName, resolveDensity, resolveSurface } from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type PageShellLayout = "default" | "feedback" | "public-auth" | "dashboard-page" | "dashboard-account";

export type PageShellProps = Omit<AppBoxProps, "component" | "children" | "density" | "surface"> & {
  id?: string;
  ariaLabel?: string;
  component?: ElementType;
  layout?: PageShellLayout;
  density?: UiDensity;
  surface?: UiSurface;
  className?: string;
  children?: ReactNode;
};

function resolvePageGap(tokens: ReturnType<typeof getAppTokens>, density: UiDensity = "standard") {
  return tokens.rhythm?.spacing?.pageGap?.[density] || (density === "compact" ? 1 : 1.5);
}

function buildRootProps(theme: Theme, layout: PageShellLayout): Partial<AppBoxProps> {
  const tokens = getAppTokens(theme);

  if (layout === "feedback") {
    return {
      minHeight: "100dvh",
      display: "grid",
      width: "100%",
      maxWidth: "100%",
      px: { xs: 1.5, sm: 2.5 },
      py: { xs: 2.5, sm: 3 },
      sx: {
        placeItems: "center",
      },
    };
  }

  if (layout === "dashboard-page" || layout === "dashboard-account") {
    return {
      minWidth: 0,
      width: "100%",
      maxWidth: "100%",
      px: 0,
      py: 0,
      gap: tokens.semantic?.contexts?.dashboard?.sectionGap?.standard || 1.5,
    };
  }

  if (layout !== "public-auth") return {};

  const ui = tokens.public;
  const publicSectionGap = tokens.semantic?.contexts?.public?.sectionGap || {};
  return {
    minHeight: { xs: "auto", sm: "clamp(500px, 68dvh, 860px)", md: "clamp(520px, 72dvh, 900px)" },
    display: "grid",
    width: "100%",
    maxWidth: "100%",
    px: { xs: 1, sm: 1.75, md: 2.5 },
    py: { xs: 3.5, sm: ui.spacing.authY.xs, md: ui.spacing.authY.md },
    position: "relative",
    minWidth: 0,
    alignItems: { xs: "start", sm: "center" },
    gap: { xs: publicSectionGap.compact || 1.25, md: publicSectionGap.standard || 1.75 },
    sx: {
      placeItems: "center",
      justifyItems: "center",
      overflowX: "clip",
      overflowY: "visible",
      backgroundColor: { xs: "background.default", lg: ui.surface.pageSolid },
      backgroundImage: { xs: "none", lg: ui.surface.pageDesktop },
    },
  };
}

function resolveLayoutClassName(layout: PageShellLayout): string {
  if (layout === "public-auth") return "public-auth-surface";
  if (layout === "feedback") return "app-feedback-surface";
  if (layout === "dashboard-page") return "dashboard-page dashboard-page-section";
  if (layout === "dashboard-account") {
    return "dashboard-page dashboard-page-section dashboard-account-page";
  }
  return "";
}

export function PageShell({
  id,
  ariaLabel,
  component = "section",
  layout = "default",
  density = "standard",
  surface = "default",
  className = "",
  children,
  ...props
}: PageShellProps) {
  const theme = useTheme<Theme>();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const rootProps = buildRootProps(theme, layout);
  const layoutClassName = resolveLayoutClassName(layout);

  return (
    <AppBox
      id={id}
      component={component}
      aria-label={ariaLabel}
      width="100%"
      maxWidth="100%"
      display="grid"
      alignContent="start"
      gap={resolvePageGap(tokens, resolvedDensity)}
      className={composeClassName(
        "app-page-shell",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        layoutClassName,
        className
      )}
      {...rootProps}
      {...props}
    >
      {children}
    </AppBox>
  );
}
