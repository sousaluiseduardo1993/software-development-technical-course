import { forwardRef } from "react";
import { Snackbar as MuiSnackbar } from "@mui/material";
import type { SnackbarProps } from "@mui/material";

export type AppSnackbarProps = SnackbarProps;

const DEFAULT_ANCHOR_ORIGIN: NonNullable<SnackbarProps["anchorOrigin"]> = {
  vertical: "bottom",
  horizontal: "right",
};

export const AppSnackbar = forwardRef<HTMLDivElement, AppSnackbarProps>(function AppSnackbar(
  { anchorOrigin = DEFAULT_ANCHOR_ORIGIN, ...props },
  ref
) {
  return <MuiSnackbar ref={ref} anchorOrigin={anchorOrigin} {...props} />;
});

AppSnackbar.displayName = "AppSnackbar";

