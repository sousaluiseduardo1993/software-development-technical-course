import { Stack, Typography, useTheme } from "@mui/material";
import type { ReactNode } from "react";
import type { StackProps, TypographyProps } from "@mui/material";
import type {
  UiDensity,
  UiIntent,
  UiSurface,
} from "@/shared/types/uiSystemContracts";
import { getStateSurfaceStyles } from "@/shared/ui/system/stateSurfaceSx";
import { getAppTokens } from "@/theme/runtime";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";

type EmptyStateSlotProps = {
  root?: StackProps;
  title?: TypographyProps;
  description?: TypographyProps;
  action?: StackProps;
};

export type EmptyStateProps = {
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
  action?: ReactNode;
  density?: UiDensity;
  intent?: UiIntent;
  surface?: UiSurface;
  slotProps?: EmptyStateSlotProps;
};

export function EmptyState({
  title = "Lista vazia",
  description = "Nenhum registro encontrado.",
  className = "",
  action = null,
  density = "standard",
  intent = "default",
  surface = "inline",
  slotProps = {},
}: EmptyStateProps) {
  const theme = useTheme();
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface, "inline");
  const resolvedIntent = resolveIntent(intent);
  const feedbackState = getAppTokens(theme).states.feedback;
  const surfaceSx = getStateSurfaceStyles(theme, resolvedSurface, {
    density: resolvedDensity,
    intent: resolvedIntent,
  });
  const rootSlotProps = slotProps.root || {};
  const titleSlotProps = stripVisualSlotProps(slotProps.title || {});
  const descriptionSlotProps = stripVisualSlotProps(slotProps.description || {});
  const actionSlotProps = slotProps.action || {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps);
  const actionRestProps = stripVisualSlotProps(actionSlotProps);

  return (
    <Stack
      role="status"
      aria-live="polite"
      spacing={0.85}
      alignItems="center"
      justifyContent="center"
      className={composeClassName(
        "app-empty-state",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}
      data-feedback-state={feedbackState.empty}
      sx={toSxArray(surfaceSx)}
      {...rootRestProps}
    >
      {title ? (
        <Typography variant="subtitle1" fontWeight={700} {...titleSlotProps}>
          {title}
        </Typography>
      ) : null}
      {description ? (
        <Typography variant="body2" color="text.secondary" {...descriptionSlotProps}>
          {description}
        </Typography>
      ) : null}
      {action ? <Stack {...actionRestProps}>{action}</Stack> : null}
    </Stack>
  );
}
