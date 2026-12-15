import type { ElementType, ReactNode } from "react";
import { Container, useTheme } from "@mui/material";
import type { ContainerProps } from "@mui/material";
import type { UiDensity, UiSurface } from "@/shared/types/uiSystemContracts";
import { getAppTokens } from "@/theme/runtime";
import {
  composeClassName,
  resolveDensity,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";

type PageContainerLayout = "default" | "dashboard" | "public" | "auth" | string;

type ContainerSpacing = {
  gap: number;
  paddingBlock: number;
};

export type PageContainerProps = Omit<
  ContainerProps,
  "component" | "maxWidth" | "disableGutters" | "className" | "children"
> & {
  component?: ElementType;
  maxWidth?: ContainerProps["maxWidth"];
  layout?: PageContainerLayout;
  density?: UiDensity;
  surface?: UiSurface;
  disableGutters?: boolean;
  className?: string;
  children?: ReactNode;
};

function resolveContainerSpacing(
  tokens: ReturnType<typeof getAppTokens>,
  density: UiDensity = "standard"
): ContainerSpacing {
  const pageGap = tokens.rhythm?.spacing?.pageGap || {};
  const sectionGap = tokens.rhythm?.spacing?.sectionGap || {};
  const fallback = pageGap[density] || pageGap.standard || sectionGap[density] || sectionGap.standard || 1.5;

  return {
    gap: pageGap[density] || pageGap.standard || fallback,
    paddingBlock: fallback,
  };
}

export function PageContainer({
  component = "div",
  maxWidth = "lg",
  layout = "default",
  density = "standard",
  surface = "default",
  disableGutters = false,
  className = "",
  children,
  ...props
}: PageContainerProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const safeProps = stripVisualSlotProps(props) as Omit<ContainerProps, "children" | "component">;
  const containerSpacing = resolveContainerSpacing(tokens, resolvedDensity);

  return (
    <Container
      component={component}
      maxWidth={maxWidth}
      disableGutters={disableGutters}
      data-app-layout={layout}
      className={composeClassName(
        "app-page-container",
        layout !== "default" ? `app-page-container--${layout}` : "",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        className
      )}
      sx={toSxArray({
        minWidth: 0,
        width: "100%",
        "--app-page-container-gap": theme.spacing(containerSpacing.gap),
        "--app-page-container-padding-block": theme.spacing(containerSpacing.paddingBlock),
      })}
      {...safeProps}
    >
      {children}
    </Container>
  );
}
