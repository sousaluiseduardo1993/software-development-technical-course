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

type FilterBarSlotProps = {
  root?: Omit<StackProps, "children">;
};

type FilterBarLayout = "default" | "inline";

export type FilterBarProps = Omit<
  StackProps,
  "direction" | "spacing" | "alignItems" | "slotProps" | "children"
> & {
  children?: ReactNode;
  direction?: StackProps["direction"];
  spacing?: StackProps["spacing"];
  alignItems?: StackProps["alignItems"];
  layout?: FilterBarLayout;
  marginTop?: number;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  className?: string;
  slotProps?: FilterBarSlotProps;
};

function resolveFilterSpacing(
  tokens: ReturnType<typeof getAppTokens>,
  density: UiDensity,
  spacing?: StackProps["spacing"]
): StackProps["spacing"] {
  if (spacing != null) return spacing;
  return (
    tokens.rhythm?.spacing?.filterGap?.[density] ||
    (density === "compact" ? 1 : density === "comfortable" ? 1.75 : 1.5)
  );
}

function resolveLayoutClass(layout: FilterBarLayout): string {
  return layout === "inline" ? "app-toolbar-inline" : "";
}

export function FilterBar({
  children,
  className = "",
  direction = { xs: "column", md: "row" },
  spacing,
  layout = "default",
  marginTop = 0,
  alignItems = { md: "center" },
  density = "standard",
  surface = "default",
  intent = "default",
  slotProps = {},
  ...props
}: FilterBarProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const resolvedSpacing = resolveFilterSpacing(tokens, resolvedDensity, spacing);
  const layoutClassName = resolveLayoutClass(layout);
  const rootSlotProps = slotProps.root ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<StackProps, "children">;
  const safeProps = stripVisualSlotProps(props) as Omit<
    StackProps,
    "children" | "direction" | "spacing" | "alignItems"
  >;

  return (
    <Stack
      direction={direction}
      spacing={resolvedSpacing}
      alignItems={alignItems}
      className={composeClassName(
        "app-filter-bar",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        layoutClassName,
        className
      )}
      sx={toSxArray({
        marginTop,
        minWidth: 0,
        width: "100%",
        maxWidth: "100%",
        flexWrap: "wrap",
        "& > *": {
          minWidth: 0,
        },
        "& .MuiFormControl-root, & .MuiTextField-root": {
          flex: "1 1 auto",
        },
      })}
      {...rootRestProps}
      {...safeProps}
    >
      {children}
    </Stack>
  );
}

