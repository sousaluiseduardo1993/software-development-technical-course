import { forwardRef } from "react";
import { Stack as MuiStack } from "@mui/material";
import type { StackProps } from "@mui/material";
import type { UiDensity, UiSurface } from "@/shared/types/uiSystemContracts";
import { composeClassName, resolveDensity, resolveSurface } from "@/shared/ui/system/contracts";

type AppStackLayout = "default" | "inline" | "section" | "card";

export type AppStackProps = Omit<StackProps, "className"> & {
  layout?: AppStackLayout;
  density?: UiDensity;
  surface?: UiSurface;
  className?: string;
};

export const AppStack = forwardRef<HTMLDivElement, AppStackProps>(function AppStack(
  {
    useFlexGap = true,
    layout = "default",
    density = "standard",
    surface = "default",
    className = "",
    ...props
  },
  ref
) {
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);

  return (
    <MuiStack
      ref={ref}
      useFlexGap={useFlexGap}
      className={composeClassName(
        "app-stack",
        layout !== "default" ? `app-stack--${layout}` : "",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        className
      )}
      {...props}
    />
  );
});

AppStack.displayName = "AppStack";
