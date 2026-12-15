import type { ElementType, ReactNode } from "react";
import { Box } from "@mui/material";
import type { BoxProps } from "@mui/material";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";

type AppBoxSlotProps = {
  root?: Omit<BoxProps, "children">;
};

export type AppBoxProps = Omit<BoxProps, "component" | "slotProps" | "className" | "children"> & {
  component?: ElementType;
  href?: string;
  target?: string;
  rel?: string;
  to?: string;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  slotProps?: AppBoxSlotProps;
  className?: string;
  children?: ReactNode;
};

export function AppBox({
  component = "div",
  density = "standard",
  surface = "default",
  intent = "default",
  slotProps = {},
  className = "",
  children,
  ...props
}: AppBoxProps) {
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const rootSlotProps = slotProps.root ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<BoxProps, "children">;
  const safeProps = stripVisualSlotProps(props) as Omit<BoxProps, "children" | "component">;

  return (
    <Box
      component={component}
      className={composeClassName(
        "app-box",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        className
      )}      sx={toSxArray({ minWidth: 0 })}
      {...rootRestProps}
      {...safeProps}
    >
      {children}
    </Box>
  );
}



