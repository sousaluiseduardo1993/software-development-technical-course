import type { ElementType, FormEventHandler, ReactNode } from "react";
import { Alert, Box, Stack, useTheme } from "@mui/material";
import type { StackProps } from "@mui/material";
import type { UiDensity } from "@/shared/types/uiSystemContracts";
import { getAppTokens } from "@/theme/runtime";
import { composeClassName, resolveDensity, toSxArray } from "@/shared/ui/system/contracts";

type FormLayoutActionRenderer = (params: { busy: boolean }) => ReactNode;

export type FormLayoutProps = Omit<StackProps, "component" | "onSubmit" | "spacing" | "children"> & {
  component?: ElementType;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  spacing?: StackProps["spacing"];
  density?: UiDensity;
  className?: string;
  error?: string;
  success?: string;
  busy?: boolean;
  disableWhileBusy?: boolean;
  children?: ReactNode;
  actions?: ReactNode | FormLayoutActionRenderer;
};

export function FormLayout({
  component = "form",
  onSubmit,
  spacing,
  density = "standard",
  className = "",
  error = "",
  success = "",
  busy = false,
  disableWhileBusy = true,
  children,
  actions = null,
  ...props
}: FormLayoutProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const feedbackState = tokens.states.feedback;
  const resolvedSpacing =
    spacing ??
    tokens.rhythm?.spacing?.formGap?.[resolvedDensity] ??
    (resolvedDensity === "compact" ? 1 : 1.5);

  const renderedActions =
    typeof actions === "function"
      ? (actions as FormLayoutActionRenderer)({
          busy,
        })
      : actions;

  return (
    <Stack
      component={component}
      onSubmit={onSubmit as StackProps["onSubmit"]}
      spacing={resolvedSpacing}
      aria-busy={busy ? "true" : "false"}
      className={composeClassName("app-form-layout", `app-density-${resolvedDensity}`, className)}
      sx={toSxArray({ minWidth: 0 })}
      {...props}
    >
      <Box
        component={disableWhileBusy ? "fieldset" : "div"}
        className="app-form-layout-fieldset"
        disabled={disableWhileBusy ? busy : undefined}
        sx={toSxArray({ gap: resolvedSpacing })}
      >
        {children}
      </Box>
      {error ? (
        <Alert severity="error" data-feedback-state={feedbackState.error}>
          {error}
        </Alert>
      ) : null}
      {success ? (
        <Alert severity="success" data-feedback-state={feedbackState.success}>
          {success}
        </Alert>
      ) : null}
      {renderedActions ? (
        <Box
          className="app-form-layout-actions"
          sx={toSxArray({
            display: "grid",
            gap: resolvedSpacing,
            minWidth: 0,
          })}
        >
          {renderedActions}
        </Box>
      ) : null}
    </Stack>
  );
}

