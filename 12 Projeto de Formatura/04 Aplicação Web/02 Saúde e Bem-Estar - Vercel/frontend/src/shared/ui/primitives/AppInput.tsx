import { forwardRef } from "react";
import { TextField as MuiTextField } from "@mui/material";
import type { TextFieldProps } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import type { UiDensity } from "@/shared/types/uiSystemContracts";
import { resolveDensity } from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type AppInputState = "default" | "success" | "error";

export type AppInputProps = Omit<TextFieldProps, "color"> & {
  state?: AppInputState;
  density?: UiDensity;
  color?: TextFieldProps["color"];
};

function resolveInputColor(
  state: AppInputState,
  color?: TextFieldProps["color"]
): TextFieldProps["color"] {
  if (color) return color;
  if (state === "error") return "error";
  if (state === "success") return "success";
  return "primary";
}

function resolveInputSize(
  density: UiDensity,
  explicitSize?: TextFieldProps["size"]
): TextFieldProps["size"] {
  if (explicitSize) return explicitSize;
  if (density === "comfortable") return "medium";
  return "small";
}

export const AppInput = forwardRef<HTMLDivElement, AppInputProps>(function AppInput(
  { state = "default", density = "standard", color, size, ...props },
  ref
) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const defaultDensitySize = tokens.density?.[resolvedDensity]?.textFieldSize || "small";
  const resolvedSize = resolveInputSize(resolvedDensity, size || defaultDensitySize);

  return (
    <MuiTextField
      ref={ref}
      color={resolveInputColor(state, color)}
      size={resolvedSize}
      data-app-input-state={state}
      data-app-density={resolvedDensity}
      {...props}
    />
  );
});

AppInput.displayName = "AppInput";
