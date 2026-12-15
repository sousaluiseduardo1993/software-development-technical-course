import type { ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import type { BoxProps, StackProps, TypographyProps } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type SectionHeaderLayout = "default" | "dashboard-kpi" | "dashboard-compact" | "dashboard-page";

type SectionHeaderSlotProps = {
  root?: Omit<StackProps, "children">;
  content?: Omit<BoxProps, "children">;
  title?: Partial<TypographyProps>;
  subtitle?: Partial<TypographyProps>;
  actions?: Omit<BoxProps, "children">;
};

export type SectionHeaderProps = {
  title?: ReactNode;
  titleId?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  layout?: SectionHeaderLayout;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  titleVariant?: TypographyProps["variant"];
  subtitleVariant?: TypographyProps["variant"];
  slotProps?: SectionHeaderSlotProps;
  className?: string;
};

function renderTitle(
  title: ReactNode,
  titleId?: string,
  titleProps: Partial<TypographyProps> = {},
  titleVariant: TypographyProps["variant"] = "h5"
): ReactNode {
  if (!title) return null;
  if (typeof title === "string") {
    return (
      <Typography id={titleId} variant={titleVariant} {...titleProps}>
        {title}
      </Typography>
    );
  }
  return title;
}

function renderSubtitle(
  subtitle: ReactNode,
  subtitleProps: Partial<TypographyProps> = {},
  subtitleVariant: TypographyProps["variant"] = "body2"
): ReactNode {
  if (!subtitle) return null;
  if (typeof subtitle === "string") {
    return (
      <Typography variant={subtitleVariant} color="text.secondary" {...subtitleProps}>
        {subtitle}
      </Typography>
    );
  }
  return subtitle;
}

export function SectionHeader({
  title,
  titleId,
  subtitle,
  actions = null,
  layout = "default",
  density = "standard",
  surface = "default",
  intent = "default",
  titleVariant = "h5",
  subtitleVariant = "body2",
  slotProps = {},
  className = "",
}: SectionHeaderProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const headerGap =
    tokens.rhythm?.spacing?.sectionGap?.[resolvedDensity] ||
    (resolvedDensity === "compact" ? 1 : 1.5);
  const dashboardSectionGap =
    tokens.semantic?.contexts?.dashboard?.sectionGap?.[resolvedDensity] || headerGap;
  const actionGap =
    tokens.rhythm?.spacing?.toolbarGap?.[resolvedDensity] ||
    (resolvedDensity === "compact" ? 0.75 : 1);
  const resolvedHeaderGap =
    layout === "dashboard-kpi"
      ? Math.max(0.75, dashboardSectionGap - 0.5)
      : layout === "dashboard-page"
        ? dashboardSectionGap
        : headerGap;
  const resolvedTitleVariant =
    layout === "dashboard-kpi" && titleVariant === "h5"
      ? "subtitle2"
      : layout === "dashboard-compact" && titleVariant === "h5"
        ? "h6"
        : titleVariant;
  const resolvedSubtitleVariant =
    layout === "dashboard-kpi" && subtitleVariant === "body2" ? "caption" : subtitleVariant;
  const rootSlotProps = slotProps.root ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<StackProps, "children">;
  const contentSlotProps = slotProps.content ?? {};
  const contentRestProps = stripVisualSlotProps(contentSlotProps) as Omit<BoxProps, "children">;
  const titleSlotProps = stripVisualSlotProps(slotProps.title ?? {}) as Partial<TypographyProps>;
  const subtitleSlotProps = stripVisualSlotProps(slotProps.subtitle ?? {}) as Partial<TypographyProps>;
  const actionsSlotProps = slotProps.actions ?? {};
  const actionsRestProps = stripVisualSlotProps(actionsSlotProps) as Omit<BoxProps, "children">;

  if (!title && !subtitle && !actions) return null;

  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={resolvedHeaderGap}
      justifyContent="space-between"
      alignItems={{ xs: "stretch", md: "center" }}
      data-app-layout={layout}
      className={composeClassName(
        "app-section-header",
        layout === "dashboard-kpi" ? "app-section-header--kpi" : "",
        layout === "dashboard-compact" ? "app-section-header--compact" : "",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}
      sx={toSxArray({
        minWidth: 0,
        "& > *": {
          minWidth: 0,
        },
      })}
      {...rootRestProps}
    >
      {title || subtitle ? (
        <Box
          className="app-section-header-content"
          sx={toSxArray({
            display: "grid",
            alignContent: "start",
            gap: resolvedDensity === "compact" ? 0.35 : 0.45,
          })}
          {...contentRestProps}
        >
          {renderTitle(title, titleId, titleSlotProps, resolvedTitleVariant)}
          {renderSubtitle(subtitle, subtitleSlotProps, resolvedSubtitleVariant)}
        </Box>
      ) : null}
      {actions ? (
        <Box
          className="app-section-header-actions"
          sx={toSxArray({
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: { xs: "flex-start", md: "flex-end" },
            columnGap: actionGap,
            rowGap: Math.max(0.5, actionGap - 0.25),
            "& > *": {
              minWidth: 0,
            },
          })}
          {...actionsRestProps}
        >
          {actions}
        </Box>
      ) : null}
    </Stack>
  );
}

