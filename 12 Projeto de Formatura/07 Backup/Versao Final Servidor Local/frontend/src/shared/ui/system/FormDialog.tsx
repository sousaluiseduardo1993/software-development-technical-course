import { useId } from "react";
import type { FormEventHandler, MouseEvent, ReactNode } from "react";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  type DialogActionsProps,
  type DialogContentProps,
  type DialogProps,
  type DialogTitleProps,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
} from "@/shared/ui/system/contracts";
import { getAppTokens } from "@/theme/runtime";

type DialogCloseHandler = NonNullable<DialogProps["onClose"]>;
type DialogCloseEvent = Parameters<DialogCloseHandler>[0];
type DialogCloseReason = Parameters<DialogCloseHandler>[1];
type DialogPaperProps = NonNullable<DialogProps["PaperProps"]>;
type DialogBackdropProps = NonNullable<DialogProps["BackdropProps"]>;

function mergeDialogSx(...values: Array<DialogProps["sx"] | undefined>): DialogProps["sx"] {
  const merged: unknown[] = [];

  for (const value of values) {
    if (!value) continue;
    if (Array.isArray(value)) {
      for (const nested of value) {
        if (nested) {
          merged.push(nested);
        }
      }
      continue;
    }
    merged.push(value);
  }

  return merged as DialogProps["sx"];
}

type FormDialogSlotProps = {
  root?: Partial<DialogProps>;
  title?: Partial<DialogTitleProps>;
  content?: Partial<DialogContentProps>;
  actions?: Partial<DialogActionsProps>;
};

type RenderDialogActions = (params: { busy: boolean }) => ReactNode;

export type DialogOverlayVariant = "none" | "soft";

export type FormDialogProps = {
  open: boolean;
  onClose?: DialogProps["onClose"];
  title: ReactNode;
  maxWidth?: DialogProps["maxWidth"];
  formId?: string;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  submitLabel?: string;
  cancelLabel?: string;
  submitDisabled?: boolean;
  submitButtonId?: string;
  busy?: boolean;
  disableCloseWhileBusy?: boolean;
  actions?: ReactNode | RenderDialogActions;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  overlayVariant?: DialogOverlayVariant;
  closeOnOverlayClick?: boolean;
  slotProps?: FormDialogSlotProps;
  className?: string;
  dialogProps?: Partial<DialogProps>;
  children?: ReactNode;
};

export function FormDialog({
  open,
  onClose,
  title,
  maxWidth = "sm",
  formId,
  onSubmit,
  submitLabel = "Salvar",
  cancelLabel = "Cancelar",
  submitDisabled = false,
  submitButtonId,
  busy = false,
  disableCloseWhileBusy = true,
  actions = null,
  density = "standard",
  surface = "default",
  intent = "default",
  overlayVariant = "none",
  closeOnOverlayClick = false,
  slotProps = {},
  className = "",
  dialogProps = {},
  children,
}: FormDialogProps) {
  const theme = useTheme();
  const generatedTitleId = useId();
  const tokens = getAppTokens(theme);
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface);
  const resolvedIntent = resolveIntent(intent);
  const isMobile = useMediaQuery(theme.breakpoints.down(tokens.responsive.dialogFullscreenDown || "sm"));

  function handleDialogClose(event: DialogCloseEvent, reason: DialogCloseReason) {
    if (reason === "backdropClick") {
      if (!closeOnOverlayClick || (busy && disableCloseWhileBusy)) {
        return;
      }
    }
    onClose?.(event, reason);
  }

  const safeDialogProps =
    typeof dialogProps === "object" && dialogProps ? (dialogProps as Partial<DialogProps>) : {};
  const safeSlotProps =
    typeof slotProps === "object" && slotProps ? (slotProps as FormDialogSlotProps) : {};
  const rootPropsWithSlots = stripVisualSlotProps(safeSlotProps.root ?? {}) as Partial<DialogProps>;
  const rootSlotProps: Partial<DialogProps> = { ...rootPropsWithSlots };
  delete rootSlotProps.slotProps;
  const titleSlotProps = stripVisualSlotProps(safeSlotProps.title ?? {});
  const contentSlotProps = stripVisualSlotProps(safeSlotProps.content ?? {});
  const actionsSlotProps = stripVisualSlotProps(safeSlotProps.actions ?? {});
  const {
    sx: rootSlotSx,
    PaperProps: rootSlotPaperProps = {},
    BackdropProps: rootSlotBackdropProps = {},
    ...rootSlotPropsRest
  } = rootSlotProps;
  const {
    className: dialogPropsClassName,
    sx: dialogPropsSx,
    PaperProps: dialogPaperProps = {},
    BackdropProps: dialogBackdropProps = {},
    ...dialogRestProps
  } = safeDialogProps;
  const mergedDialogSx = mergeDialogSx(
    { pointerEvents: closeOnOverlayClick ? "auto" : "none" },
    overlayVariant === "soft"
      ? {
          backgroundColor:
            "color-mix(in srgb, var(--mui-palette-common-black) 26%, transparent)",
        }
      : undefined,
    rootSlotSx,
    dialogPropsSx
  );
  const normalizedRootPaperProps = rootSlotPaperProps as DialogPaperProps;
  const normalizedDialogPaperProps = dialogPaperProps as DialogPaperProps;
  const mergedPaperProps: DialogPaperProps = {
    ...normalizedRootPaperProps,
    ...normalizedDialogPaperProps,
    sx: mergeDialogSx(
      {
        pointerEvents: "auto",
        border: "1px solid var(--dash-surface-dialog-border, var(--mui-palette-divider))",
        borderRadius: `${tokens.component.dialog.radiusDesktop}px`,
        boxShadow: "var(--dash-surface-dialog-shadow, var(--dash-shadow-float))",
      },
      normalizedRootPaperProps.sx,
      normalizedDialogPaperProps.sx
    ),
  };
  const normalizedRootBackdropProps = rootSlotBackdropProps as DialogBackdropProps;
  const normalizedDialogBackdropProps = dialogBackdropProps as DialogBackdropProps;
  const mergedBackdropProps: DialogBackdropProps = {
    ...normalizedRootBackdropProps,
    ...normalizedDialogBackdropProps,
    invisible: true,
  };
  const dialogTitleId =
    String(dialogRestProps["aria-labelledby"] || rootSlotPropsRest["aria-labelledby"] || "").trim() ||
    generatedTitleId;

  const resolvedActions =
    typeof actions === "function"
      ? (actions as RenderDialogActions)({
          busy,
        })
      : actions;

  return (
    <Dialog
      open={open}
      onClose={handleDialogClose}
      fullScreen={isMobile}
      fullWidth
      maxWidth={maxWidth}
      scroll="paper"
      data-dialog-intent={resolvedIntent}
      className={composeClassName(
        "app-form-dialog",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`,
        dialogPropsClassName,
        className
      )}
      {...rootSlotPropsRest}
      {...dialogRestProps}
      aria-labelledby={dialogTitleId}
      hideBackdrop
      BackdropProps={mergedBackdropProps}
      disableScrollLock
      disableEscapeKeyDown={false}
      slotProps={{
        root: {
          sx: mergedDialogSx,
        },
      }}
      PaperProps={mergedPaperProps}
    >
      <DialogTitle className="app-form-dialog-title" {...titleSlotProps} id={dialogTitleId}>
        {title}
      </DialogTitle>
      <DialogContent dividers={isMobile} className="app-form-dialog-content" {...contentSlotProps}>
        {onSubmit && formId ? (
          <form id={formId} onSubmit={onSubmit} className="app-form-dialog-form">
            {children}
          </form>
        ) : (
          children
        )}
      </DialogContent>
      <DialogActions className="app-form-dialog-actions" {...actionsSlotProps}>
        {resolvedActions || (
          <>
            <ActionButton
              type="button"
              action="quiet"
              onClick={(event: MouseEvent<HTMLButtonElement>) => handleDialogClose(event, "escapeKeyDown")}
              disabled={busy}
            >
              {cancelLabel}
            </ActionButton>
            <ActionButton
              id={submitButtonId}
              type={formId ? "submit" : "button"}
              form={formId}
              action="primary"
              loading={busy}
              disabled={busy || submitDisabled}
            >
              {submitLabel}
            </ActionButton>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

