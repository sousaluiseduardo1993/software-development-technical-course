import { useCallback, useState } from "react";
import {
  useDestructiveConfirmController,
  type DestructiveConfirmState,
} from "@/shared/hooks/useDestructiveConfirmController";

type ConfirmOptions<TResult, TPayload> = {
  closeOnSuccess?: boolean;
  onSuccess?: (result: TResult, payload: TPayload | null) => void;
  onError?: (error: unknown, payload: TPayload | null) => void;
};

type ConfirmResult<TResult> =
  | { ok: true; result: TResult }
  | { ok: false; error: unknown };

type ConfirmDialogState<TPayload> = DestructiveConfirmState<TPayload> & {
  busy: boolean;
};

export function useConfirmableAction<TPayload = unknown>(
  initialState: Partial<DestructiveConfirmState<TPayload>> = {}
) {
  const { state, openConfirm, closeConfirm, updateConfirm } =
    useDestructiveConfirmController<TPayload>(initialState);
  const [busy, setBusy] = useState(false);

  const requestConfirm = useCallback(
    (nextConfig: Partial<DestructiveConfirmState<TPayload>> = {}) => {
      openConfirm(nextConfig);
    },
    [openConfirm]
  );

  const cancel = useCallback(() => {
    if (busy) return;
    closeConfirm();
  }, [busy, closeConfirm]);

  const confirm = useCallback(
    async <TResult>(
      action: (payload: TPayload | null, dialog: DestructiveConfirmState<TPayload>) => Promise<TResult> | TResult,
      options: ConfirmOptions<TResult, TPayload> = {}
    ): Promise<ConfirmResult<TResult>> => {
      if (typeof action !== "function") {
        closeConfirm();
        return {
          ok: false,
          error: new Error("A acao de confirmacao fornecida e invalida."),
        };
      }

      try {
        setBusy(true);
        const result = await action(state.payload, state);
        if (options.closeOnSuccess !== false) {
          closeConfirm();
        }
        options.onSuccess?.(result, state.payload);
        return { ok: true, result };
      } catch (confirmError) {
        options.onError?.(confirmError, state.payload);
        return { ok: false, error: confirmError };
      } finally {
        setBusy(false);
      }
    },
    [closeConfirm, state]
  );

  const dialog: ConfirmDialogState<TPayload> = {
    open: Boolean(state.open),
    title: state.title || "Confirmar acao",
    description: state.description || "",
    confirmText: state.confirmText || "Confirmar",
    payload: state.payload ?? null,
    busy,
  };

  return {
    dialog,
    requestConfirm,
    confirm,
    cancel,
    busy,
    updateConfirm,
  };
}
