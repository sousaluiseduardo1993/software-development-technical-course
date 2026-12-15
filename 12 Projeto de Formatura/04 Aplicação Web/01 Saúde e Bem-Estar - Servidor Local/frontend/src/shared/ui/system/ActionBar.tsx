import type { ReactNode } from "react";
import { Stack } from "@mui/material";
import type { StackProps } from "@mui/material";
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

type ActionBarSlotProps = {
  root?: Omit<StackProps, "children"> & { "data-testid"?: string };
};

type ActionBarLayout = "default" | "inline";

export type ActionBarProps = Omit<StackProps, "direction" | "spacing" | "slotProps" | "children"> & {
  children?: ReactNode;
  direction?: StackProps["direction"];
  spacing?: StackProps["spacing"];
  layout?: ActionBarLayout;
  marginTop?: number;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  className?: string;
  slotProps?: ActionBarSlotProps;
};

function resolveSpacingValue(
  tokens: ReturnType<typeof getAppTokens>,
  density: UiDensity,
  spacing?: StackProps["spacing"]
): StackProps["spacing"] {
  if (spacing != null) return spacing;
  return tokens.rhythm?.spacing?.toolbarGap?.[density] || (density === "compact" ? 0.75 : 1);
}

function resolveLayoutClass(layout: ActionBarLayout): string {
  return layout === "inline" ? "app-toolbar-inline" : "";
}

export function ActionBar({
  children,
  className = "",
  direction = { xs: "column", sm: "row" },
  spacing,
  layout = "default",
  marginTop = 0,
  density = "standard",
  surface = "default",
  intent = "default",
  slotProps = {},
  ...props
}: ActionBarProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const resolvedSpacing = resolveSpacingValue(tokens, resolvedDensity, spacing);
  const spacingNumber = typeof resolvedSpacing === "number" ? resolvedSpacing : 1;
  const layoutClassName = resolveLayoutClass(layout);
  const verticalSpacing =
    resolvedDensity === "compact"
      ? Math.max(0.5, spacingNumber - 0.25)
      : Math.max(0.75, spacingNumber - 0.2);
  const rootSlotProps = slotProps.root ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<StackProps, "children">;
  const safeProps = stripVisualSlotProps(props) as Omit<
    StackProps,
    "children" | "direction" | "spacing"
  >;

  return (
    <Stack
      direction={direction}
      spacing={resolvedSpacing}
      className={composeClassName(
        "app-action-bar",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        layoutClassName,
        className
      )}
      sx={toSxArray({
        marginTop,
        minWidth: 0,
        maxWidth: "100%",
        flexWrap: "wrap",
        alignItems: { xs: "stretch", sm: "center" },
        rowGap: verticalSpacing,
        columnGap: resolvedSpacing,
        "& > *": {
          minWidth: 0,
        },
        "& .MuiButton-root": {
          flexShrink: 0,
        },
      })}
      {...rootRestProps}
      {...safeProps}
    >
      {children}
    </Stack>
  );
}

