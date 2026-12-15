import type { ComponentProps, ReactNode } from "react";
import { Box, Stack, Typography } from "@mui/material";
import type { BoxProps, StackProps, TypographyProps } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type MobileActionsSlotProps = {
  root?: Omit<BoxProps, "children">;
  label?: Partial<TypographyProps>;
  actions?: Omit<StackProps, "children">;
  clearButton?: Omit<ComponentProps<typeof ActionButton>, "children">;
};

export type MobileActionsProps = {
  selectedCount?: number;
  label?: string;
  actions?: ReactNode;
  onClear?: (() => void) | null;
  clearLabel?: string;
  className?: string;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  busy?: boolean;
  slotProps?: MobileActionsSlotProps;
};

export function MobileActions({
  selectedCount = 0,
  label = "",
  actions = null,
  onClear = null,
  clearLabel = "Limpar seleção",
  className = "",
  density = "standard",
  surface = "default",
  intent = "default",
  busy = false,
  slotProps = {},
}: MobileActionsProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const rootGap =
    tokens.rhythm?.spacing?.mobileActionsGap?.[resolvedDensity] ||
    (resolvedDensity === "compact" ? 0.65 : 0.8);
  const rootSlotProps = slotProps.root ?? {};
  const labelSlotProps = stripVisualSlotProps(slotProps.label ?? {}) as Partial<TypographyProps>;
  const actionsSlotProps = slotProps.actions ?? {};
  const clearButtonSlotProps = stripVisualSlotProps(slotProps.clearButton ?? {}) as Omit<
    ComponentProps<typeof ActionButton>,
    "children"
  >;
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<BoxProps, "children">;
  const actionsRestProps = stripVisualSlotProps(actionsSlotProps) as Omit<StackProps, "children">;

  if (!selectedCount) return null;

  return (
    <Box
      role="status"
      aria-live="polite"
      className={composeClassName(
        "app-mobile-actions",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}
      sx={toSxArray({ minWidth: 0 })}
      {...rootRestProps}
    >
      <Stack spacing={rootGap}>
        <Typography variant="body2" fontWeight={700} {...labelSlotProps}>
          {label || `${selectedCount} selecionado(s)`}
        </Typography>
        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          alignItems="center"
          sx={toSxArray({
            width: "100%",
            "& .MuiButton-root": {
              flex: "1 1 auto",
            },
          })}
          {...actionsRestProps}
        >
          {actions || null}
          {onClear ? (
            <ActionButton
              type="button"
              action="quiet"
              size="small"
              disabled={busy}
              onClick={onClear}
              className="dashboard-mobile-bulk-clear"
              {...clearButtonSlotProps}
            >
              {clearLabel}
            </ActionButton>
          ) : null}
        </Stack>
      </Stack>
    </Box>
  );
}
