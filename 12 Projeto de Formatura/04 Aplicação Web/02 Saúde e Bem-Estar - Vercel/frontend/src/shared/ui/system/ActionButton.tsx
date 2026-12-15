import type { ElementType } from "react";
import { forwardRef } from "react";
import { Button } from "@mui/material";
import type { ButtonProps } from "@mui/material/Button";
import { useTheme } from "@mui/material/styles";
import { resolveActionRole } from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type ActionRole = "primary" | "secondary" | "destructive" | "quiet";

type SemanticAction = {
  color: NonNullable<ButtonProps["color"]>;
  variant: NonNullable<ButtonProps["variant"]>;
};

type ActionButtonProps = Omit<ButtonProps, "color" | "variant" | "action"> & {
  action?: ActionRole;
  color?: ButtonProps["color"];
  variant?: ButtonProps["variant"];
  component?: ElementType;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
};

const FALLBACK_ACTION_PROPS: Record<ActionRole, SemanticAction> = Object.freeze({
  primary: Object.freeze({ variant: "contained", color: "primary" }),
  secondary: Object.freeze({ variant: "contained", color: "secondary" }),
  destructive: Object.freeze({ variant: "outlined", color: "error" }),
  quiet: Object.freeze({ variant: "text", color: "inherit" }),
});

export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(
  function ActionButton(
    {
      action = "primary",
      variant,
      color,
      loading = false,
      loadingPosition = "center",
      children,
      disabled,
      ...props
    },
    ref
  ) {
    const theme = useTheme();
    const tokens = getAppTokens(theme);
    const resolvedAction = resolveActionRole(action) as ActionRole;
    const semanticAction =
      (tokens.action?.[resolvedAction] as SemanticAction | undefined) ||
      FALLBACK_ACTION_PROPS[resolvedAction];
    const resolvedVariant = variant ?? semanticAction.variant;
    const resolvedColor = color ?? semanticAction.color;

    return (
      <Button
        ref={ref}
        variant={resolvedVariant}
        color={resolvedColor}
        loading={Boolean(loading)}
        loadingPosition={loadingPosition}
        disabled={loading ? true : disabled}
        data-app-action={resolvedAction}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

ActionButton.displayName = "ActionButton";
