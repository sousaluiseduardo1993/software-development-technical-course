import { forwardRef } from "react";
import { Container as MuiContainer } from "@mui/material";
import type { ContainerProps } from "@mui/material";
import type { UiDensity, UiSurface } from "@/shared/types/uiSystemContracts";
import { composeClassName, resolveDensity, resolveSurface } from "@/shared/ui/system/contracts";

type AppContainerLayout = "default" | "public" | "dashboard" | "content" | "form";

export type AppContainerProps = Omit<ContainerProps, "className"> & {
  layout?: AppContainerLayout;
  density?: UiDensity;
  surface?: UiSurface;
  className?: string;
};

export const AppContainer = forwardRef<HTMLDivElement, AppContainerProps>(function AppContainer(
  {
    maxWidth = "lg",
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
    <MuiContainer
      ref={ref}
      maxWidth={maxWidth}
      className={composeClassName(
        "app-container",
        layout !== "default" ? `app-container--${layout}` : "",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        className
      )}
      {...props}
    />
  );
});

AppContainer.displayName = "AppContainer";
