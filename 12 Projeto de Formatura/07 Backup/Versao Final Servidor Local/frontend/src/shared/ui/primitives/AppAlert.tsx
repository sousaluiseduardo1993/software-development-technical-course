import { forwardRef } from "react";
import { Alert as MuiAlert } from "@mui/material";
import type { AlertColor, AlertProps } from "@mui/material";

type AppAlertState = "default" | "success" | "warning" | "error" | "info";

export type AppAlertProps = Omit<AlertProps, "severity"> & {
  state?: AppAlertState;
  severity?: AlertColor;
};

function resolveSeverity(
  state: AppAlertState,
  severity?: AlertColor
): AlertColor {
  if (severity) return severity;
  if (state === "success") return "success";
  if (state === "warning") return "warning";
  if (state === "info") return "info";
  return "error";
}

export const AppAlert = forwardRef<HTMLDivElement, AppAlertProps>(function AppAlert(
  { state = "default", severity, ...props },
  ref
) {
  return (
    <MuiAlert
      ref={ref}
      severity={resolveSeverity(state, severity)}
      data-feedback-state={state === "default" ? undefined : state}
      {...props}
    />
  );
});

AppAlert.displayName = "AppAlert";

