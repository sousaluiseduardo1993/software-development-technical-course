import type { ReactNode } from "react";
import { Alert, Box, Card, CardContent } from "@mui/material";
import type { AlertProps, BoxProps, CardProps, CardContentProps } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { JSX } from "react";
import { useTheme } from "@mui/material/styles";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import { SectionHeader } from "@/shared/ui/system/SectionHeader";
import type { SectionHeaderProps } from "@/shared/ui/system/SectionHeader";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type DataCardLayout =
  | "default"
  | "public-auth-card"
  | "feedback-card"
  | "dashboard-panel"
  | "dashboard-kpi"
  | "dashboard-compact";

type DataCardVariant = CardProps["variant"] | (string & {});

type DataCardSlotProps = {
  root?: Omit<CardProps, "children"> & { "data-testid"?: string };
  content?: Omit<CardContentProps, "children"> & { "data-testid"?: string };
  toolbar?: Omit<BoxProps, "children"> & { "data-testid"?: string };
  errorAlert?: Omit<AlertProps, "children"> & { "data-testid"?: string };
  header?: SectionHeaderProps["slotProps"];
};

export type DataCardProps = Omit<CardProps, "children" | "variant" | "title" | "className"> & {
  className?: string;
  title?: ReactNode;
  titleId?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  toolbar?: ReactNode;
  error?: string;
  children?: ReactNode;
  ariaLabelledBy?: string;
  layout?: DataCardLayout;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  slotProps?: DataCardSlotProps;
  contentClassName?: string;
  marginTop?: number;
  variant?: DataCardVariant;
};

function toPixelRadius(value: string | number | undefined): string | number | undefined {
  return typeof value === "number" ? `${value}px` : value;
}

function resolveLayoutClassName(layout: DataCardLayout): string {
  if (layout === "public-auth-card") return "public-auth-card";
  if (layout === "feedback-card") return "app-feedback-card";
  if (layout === "dashboard-panel") return "app-data-card--panel";
  if (layout === "dashboard-kpi") return "app-data-card--kpi dashboard-kpi-card";
  if (layout === "dashboard-compact") return "app-data-card--compact";
  return "";
}

function resolveLayoutContentClassName(layout: DataCardLayout): string {
  if (layout === "dashboard-panel") {
    return "app-data-card-content--panel";
  }
  if (layout === "dashboard-kpi") {
    return "dashboard-card-content--compact app-data-card-content--kpi";
  }
  if (layout === "dashboard-compact") {
    return "dashboard-card-content--compact app-data-card-content--compact";
  }
  if (layout === "public-auth-card") return "app-data-card-content";
  return "";
}

function resolveLayoutVariant(layout: DataCardLayout, explicitVariant?: DataCardVariant): DataCardVariant | undefined {
  if (explicitVariant != null) return explicitVariant;
  if (layout === "dashboard-panel") return "dashboardPanel";
  if (layout === "dashboard-kpi") return "dashboardKpi";
  if (layout === "dashboard-compact") return "dashboardCompact";
  if (layout === "public-auth-card" || layout === "feedback-card") return "outlined";
  return undefined;
}

function resolveLayoutSx(theme: Theme, layout: DataCardLayout): { root: SxProps<Theme>; content: SxProps<Theme> } {
  if (layout === "feedback-card") {
    return {
      root: {
        width: "min(42.5rem, 100%)",
      },
      content: {
        gap: 2,
      },
    };
  }

  if (layout !== "public-auth-card") {
    if (layout === "dashboard-kpi") {
      return {
        root: {
          height: "100%",
        },
        content: {
          height: "100%",
        },
      };
    }
    return { root: {}, content: {} };
  }

  const ui = getAppTokens(theme).public;
  const cardPadding = getAppTokens(theme).rhythm?.spacing?.cardPadding || {};
  const sectionGap = getAppTokens(theme).rhythm?.spacing?.sectionGap || {};
  return {
    root: {
      width: "min(33.75rem, 100%)",
      minWidth: 0,
      position: "relative",
      zIndex: 1,
      borderRadius: toPixelRadius(ui.radius.lg),
      border: "1px solid",
      borderColor: "divider",
      boxShadow: { xs: "none", lg: ui.shadow.floating },
      background: { xs: ui.surface.authCardSolid, lg: ui.surface.authCardDesktop },
    },
    content: {
      display: "grid",
      gap: sectionGap.standard || 1.4,
      p: {
        xs: (cardPadding.compact || 1.5) + 0.8,
        md: (cardPadding.comfortable || 2.5) + 0.4,
      },
    },
  };
}

export function DataCard({
  className = "",
  title,
  titleId,
  subtitle,
  actions,
  toolbar,
  error = "",
  children,
  ariaLabelledBy,
  layout = "default",
  density = "standard",
  surface = "card",
  intent = "default",
  slotProps = {},
  contentClassName = "",
  marginTop = 0,
  variant,
  ...props
}: DataCardProps): JSX.Element {
  const theme = useTheme();
  const labelledBy = ariaLabelledBy || (typeof title === "string" && titleId ? titleId : undefined);
  const layoutSx = resolveLayoutSx(theme, layout);
  const layoutClassName = resolveLayoutClassName(layout);
  const layoutContentClassName = resolveLayoutContentClassName(layout);
  const resolvedVariant = resolveLayoutVariant(layout, variant);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface, "card");
  const resolvedIntent = resolveIntent(intent);
  const rootSlotProps = slotProps.root ?? {};
  const contentSlotProps = slotProps.content ?? {};
  const toolbarSlotProps = slotProps.toolbar ?? {};
  const errorSlotProps = stripVisualSlotProps(slotProps.errorAlert ?? {}) as AlertProps;
  const headerSlotProps = slotProps.header ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<CardProps, "children">;
  const contentRootRestProps = stripVisualSlotProps(contentSlotProps) as Omit<CardContentProps, "children">;
  const toolbarRestProps = stripVisualSlotProps(toolbarSlotProps) as Omit<BoxProps, "children">;
  const baseContentClassName =
    layout === "dashboard-panel" || layout === "dashboard-kpi" || layout === "dashboard-compact"
      ? "dashboard-card-content"
      : "app-data-card-content";

  const resolvedContentClassName = composeClassName(
    baseContentClassName,
    layoutContentClassName,
    contentClassName
  );

  return (
    <Card
      className={composeClassName(
        "app-data-card",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        layoutClassName,
        className
      )}
      aria-labelledby={labelledBy}
      variant={resolvedVariant as CardProps["variant"]}
      data-app-layout={layout}
      sx={toSxArray(
        {
          marginTop,
          minWidth: 0,
          maxWidth: "100%",
        },
        layoutSx.root
      )}
      {...rootRestProps}
      {...props}
    >
      <CardContent
        className={resolvedContentClassName}
        sx={toSxArray(undefined, layoutSx.content)}
        {...contentRootRestProps}
      >
        <SectionHeader
          title={title}
          {...(titleId ? { titleId } : {})}
          subtitle={subtitle}
          actions={actions}
          layout={
            layout === "dashboard-kpi"
              ? "dashboard-kpi"
              : layout === "dashboard-compact"
                ? "dashboard-compact"
                : "default"
          }
          density={resolvedDensity}
          surface={resolvedSurface}
          intent={resolvedIntent}
          slotProps={headerSlotProps}
        />
        {toolbar ? (
          <Box className="dashboard-card-toolbar" {...toolbarRestProps}>
            {toolbar}
          </Box>
        ) : null}
        {error ? <Alert severity="error" {...errorSlotProps}>{error}</Alert> : null}
        {children}
      </CardContent>
    </Card>
  );
}

