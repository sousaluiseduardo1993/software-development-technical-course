import type { MouseEvent, ReactNode } from "react";
import { Stack, Typography } from "@mui/material";
import type { ButtonProps, DialogProps } from "@mui/material";
import type { JSX } from "react";
import type { UiIntent } from "@/shared/types/uiSystemContracts";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import { FormDialog } from "@/shared/ui/system/FormDialog";
import type { FormDialogProps } from "@/shared/ui/system/FormDialog";

type ConfirmDialogProps = {
  open: boolean;
  onClose?: DialogProps["onClose"];
  onConfirm?: () => void | Promise<void>;
  title: ReactNode;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  confirmColor?: ButtonProps["color"];
  maxWidth?: DialogProps["maxWidth"];
  busy?: boolean;
  disableConfirm?: boolean;
  disableCloseWhileBusy?: boolean;
  children?: ReactNode;
  density?: FormDialogProps["density"];
  surface?: FormDialogProps["surface"];
  intent?: UiIntent;
  overlayVariant?: FormDialogProps["overlayVariant"];
  closeOnOverlayClick?: FormDialogProps["closeOnOverlayClick"];
  slotProps?: FormDialogProps["slotProps"];
  dialogProps?: FormDialogProps["dialogProps"];
};

function resolveIntent(intent: UiIntent | undefined, destructive: boolean): UiIntent {
  if (intent) return intent;
  return destructive ? "destructive" : "default";
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description = "",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  destructive = true,
  confirmColor,
  maxWidth = "xs",
  busy = false,
  disableConfirm = false,
  disableCloseWhileBusy = true,
  children = null,
  density = "standard",
  surface = "default",
  intent,
  overlayVariant = "none",
  closeOnOverlayClick = false,
  slotProps = {},
  dialogProps = {},
}: ConfirmDialogProps): JSX.Element {
  const resolvedIntent = resolveIntent(intent, destructive);

  const mergedDialogProps: Partial<DialogProps> = {
    fullWidth: true,
    className: "app-confirm-dialog",
    ...(busy && disableCloseWhileBusy
      ? {
          disableEscapeKeyDown: true,
        }
      : {}),
    ...dialogProps,
  };

  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      busy={busy}
      disableCloseWhileBusy={disableCloseWhileBusy}
      density={density}
      surface={surface}
      intent={resolvedIntent}
      overlayVariant={overlayVariant}
      closeOnOverlayClick={closeOnOverlayClick}
      slotProps={slotProps}
      dialogProps={mergedDialogProps}
      actions={
        <>
          <ActionButton
            action="quiet"
            onClick={(event: MouseEvent<HTMLButtonElement>) => onClose?.(event, "escapeKeyDown")}
            disabled={busy}
          >
            {cancelText}
          </ActionButton>
          <ActionButton
            action={resolvedIntent === "destructive" ? "destructive" : "primary"}
            color={confirmColor}
            onClick={onConfirm}
            loading={busy}
            disabled={busy || disableConfirm}
          >
            {confirmText}
          </ActionButton>
        </>
      }
    >
      <Stack spacing={1}>
        {description ? <Typography>{description}</Typography> : null}
        {children}
      </Stack>
    </FormDialog>
  );
}
