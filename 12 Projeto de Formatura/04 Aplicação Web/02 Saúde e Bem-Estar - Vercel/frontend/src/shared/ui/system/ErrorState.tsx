import { Alert, Stack, Typography, useTheme } from "@mui/material";
import type { AlertColor, AlertProps, StackProps, TypographyProps } from "@mui/material";
import type { ReactNode } from "react";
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

const INTENT_TO_SEVERITY: Readonly<Record<UiIntent, AlertColor>> = Object.freeze({
  default: "error",
  destructive: "error",
  warning: "warning",
  info: "info",
  success: "success",
  error: "error",
});

type ErrorStateSlotProps = {
  root?: AlertProps;
  title?: TypographyProps;
  description?: TypographyProps;
  action?: StackProps;
};

export type ErrorStateProps = {
  title?: ReactNode;
  description?: ReactNode;
  severity?: AlertColor;
  className?: string;
  action?: ReactNode;
  density?: UiDensity;
  intent?: UiIntent;
  surface?: UiSurface;
  slotProps?: ErrorStateSlotProps;
};

function resolveSeverity(intent: UiIntent, severity?: AlertColor): AlertColor {
  if (severity) return severity;
  return INTENT_TO_SEVERITY[intent] || "error";
}

export function ErrorState({
  title = "Falha ao carregar dados",
  description = "",
  severity,
  className = "",
  action = null,
  density = "standard",
  intent = "default",
  surface = "inline",
  slotProps = {},
}: ErrorStateProps) {
  const theme = useTheme();
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface, "inline");
  const resolvedIntent = resolveIntent(intent);
  const feedbackState = getAppTokens(theme).states.feedback;
  const resolvedSeverity = resolveSeverity(resolvedIntent, severity);
  const surfaceSx = getStateSurfaceStyles(theme, resolvedSurface, {
    density: resolvedDensity,
    intent: resolvedIntent,
  });
  const rootSlotProps = slotProps.root || {};
  const titleSlotProps = stripVisualSlotProps(slotProps.title || {});
  const descriptionSlotProps = stripVisualSlotProps(slotProps.description || {});
  const actionSlotProps = slotProps.action || {};
  const rootPropsWithSlots = stripVisualSlotProps(rootSlotProps) as AlertProps;
  const rootRestProps: AlertProps = { ...rootPropsWithSlots };
  delete rootRestProps.slotProps;
  const actionRestProps = stripVisualSlotProps(actionSlotProps);

  return (
    <Alert
      severity={resolvedSeverity}
      className={composeClassName(
        "app-error-state",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}
      data-feedback-state={feedbackState.error}
      sx={toSxArray({
        ...surfaceSx,
        alignItems: "stretch",
        "& .MuiAlert-message": {
          width: "100%",
        },
      })}
      {...rootRestProps}
    >
      <Stack spacing={0.35}>
        {title ? <Typography fontWeight={700} {...titleSlotProps}>{title}</Typography> : null}
        {description ? <Typography {...descriptionSlotProps}>{description}</Typography> : null}
        {action ? <Stack {...actionRestProps}>{action}</Stack> : null}
      </Stack>
    </Alert>
  );
}
