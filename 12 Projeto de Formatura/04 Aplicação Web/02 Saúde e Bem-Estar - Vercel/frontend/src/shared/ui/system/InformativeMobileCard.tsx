import type { ReactNode } from "react";
import { Card, CardContent, Stack, Typography } from "@mui/material";
import type { CardContentProps, CardProps, StackProps, TypographyProps } from "@mui/material";
import { styled } from "@/shared/ui/mui/styles";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
} from "@/shared/ui/system/contracts";

const MobileCardActions = styled(Stack)(({ theme }) => ({
  width: "100%",
  paddingTop: theme.spacing(1),
  borderTop: "1px solid var(--dash-border-soft, var(--mui-palette-divider))",
}));

type InformativeMobileCardSlotProps = {
  root?: Omit<CardProps, "children">;
  content?: Omit<CardContentProps, "children">;
  title?: Partial<TypographyProps>;
  subtitle?: Partial<TypographyProps>;
  meta?: Partial<TypographyProps>;
  status?: Partial<TypographyProps>;
  actions?: Omit<StackProps, "children">;
};

export type InformativeMobileCardProps = Omit<CardProps, "children" | "title" | "className"> & {
  title?: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  status?: ReactNode;
  read?: boolean | number;
  actions?: ReactNode;
  children?: ReactNode;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  className?: string;
  contentClassName?: string;
  layout?: string;
  slotProps?: InformativeMobileCardSlotProps;
};

export function InformativeMobileCard({
  title,
  subtitle = "",
  meta = "",
  status = null,
  actions = null,
  children = null,
  density = "standard",
  surface = "card",
  intent = "default",
  className = "dashboard-card dashboard-mobile-info-card dashboard-row-card",
  contentClassName = "dashboard-mobile-card-content app-mobile-info-card-content",
  layout = "dashboard-panel",
  slotProps = {},
  ...props
}: InformativeMobileCardProps) {
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface, "card");
  const resolvedIntent = resolveIntent(intent);
  const rootSlotProps = slotProps.root ?? {};
  const contentSlotProps = slotProps.content ?? {};
  const titleSlotProps = stripVisualSlotProps(slotProps.title ?? {}) as Partial<TypographyProps>;
  const subtitleSlotProps = stripVisualSlotProps(slotProps.subtitle ?? {}) as Partial<TypographyProps>;
  const metaSlotProps = stripVisualSlotProps(slotProps.meta ?? {}) as Partial<TypographyProps>;
  const statusSlotProps = stripVisualSlotProps(slotProps.status ?? {}) as Partial<TypographyProps>;
  const actionsSlotProps = stripVisualSlotProps(slotProps.actions ?? {}) as Omit<StackProps, "children">;
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<CardProps, "children">;
  const contentRestProps = stripVisualSlotProps(contentSlotProps) as Omit<CardContentProps, "children">;

  return (
    <Card
      className={composeClassName(
        className,
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`
      )}
      data-app-layout={layout}
      {...rootRestProps}
      {...props}
    >
      <CardContent className={contentClassName} {...contentRestProps}>
        {title ? <Typography fontWeight={700} {...titleSlotProps}>{title}</Typography> : null}
        {subtitle ? (
          <Typography variant="body2" color="text.secondary" {...subtitleSlotProps}>
            {subtitle}
          </Typography>
        ) : null}
        {meta ? (
          <Typography variant="caption" color="text.secondary" {...metaSlotProps}>
            {meta}
          </Typography>
        ) : null}
        {children}
        {status ? (
          <Typography variant="body2" color="text.secondary" {...statusSlotProps}>
            {status}
          </Typography>
        ) : null}
        {actions ? (
          <MobileCardActions
            direction="row"
            spacing={1}
            flexWrap="wrap"
            {...actionsSlotProps}
          >
            {actions}
          </MobileCardActions>
        ) : null}
      </CardContent>
    </Card>
  );
}

