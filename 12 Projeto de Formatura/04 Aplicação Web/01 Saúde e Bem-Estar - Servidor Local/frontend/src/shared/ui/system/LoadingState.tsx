import { CircularProgress, Skeleton, Stack, Typography, useTheme } from "@mui/material";
import type {
  CircularProgressProps,
  SkeletonProps,
  StackProps,
  TypographyProps,
} from "@mui/material";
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

type LoadingStateVariant = "spinner" | "skeleton";

type LoadingStateSlotProps = {
  root?: StackProps;
  label?: TypographyProps;
  spinner?: Partial<CircularProgressProps>;
  skeleton?: Partial<SkeletonProps>;
};

export type LoadingStateProps = {
  label?: string;
  variant?: LoadingStateVariant;
  skeletonRows?: number;
  className?: string;
  density?: UiDensity;
  intent?: UiIntent;
  surface?: UiSurface;
  slotProps?: LoadingStateSlotProps;
};

export function LoadingState({
  label = "Carregando...",
  variant = "spinner",
  skeletonRows = 3,
  className = "",
  density = "standard",
  intent = "default",
  surface = "inline",
  slotProps = {},
}: LoadingStateProps) {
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
  const labelSlotProps = stripVisualSlotProps(slotProps.label || {});
  const spinnerSlotProps = stripVisualSlotProps(slotProps.spinner || {});
  const skeletonSlotProps = stripVisualSlotProps(slotProps.skeleton || {});
  const rootRestProps = stripVisualSlotProps(rootSlotProps);
  const rootSxComposed = toSxArray(surfaceSx);

  if (variant === "skeleton") {
    return (
      <Stack
        role="status"
        aria-live="polite"
        spacing={1}
        className={composeClassName(
          "app-loading-state",
          `app-density-${resolvedDensity}`,
          `app-surface-${resolvedSurface}`,
          `app-intent-${resolvedIntent}`,
          className
        )}
        data-feedback-state={feedbackState.loading}
        sx={rootSxComposed}
        {...rootRestProps}
      >
        {Array.from({ length: Math.max(1, Number(skeletonRows) || 3) }).map((_, index) => (
          <Skeleton
            key={`state-skeleton-${index}`}
            variant="rounded"
            height={resolvedDensity === "compact" ? 34 : 40}
            {...skeletonSlotProps}
          />
        ))}
        {label ? (
          <Typography variant="body2" color="text.secondary" {...labelSlotProps}>
            {label}
          </Typography>
        ) : null}
      </Stack>
    );
  }

  return (
    <Stack
      role="status"
      aria-live="polite"
      spacing={1}
      alignItems="center"
      className={composeClassName(
        "app-loading-state",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}
      data-feedback-state={feedbackState.loading}
      sx={rootSxComposed}
      {...rootRestProps}
    >
      <CircularProgress size={resolvedDensity === "compact" ? 20 : 24} {...spinnerSlotProps} />
      <Typography variant="body2" color="text.secondary" {...labelSlotProps}>
        {label}
      </Typography>
    </Stack>
  );
}
