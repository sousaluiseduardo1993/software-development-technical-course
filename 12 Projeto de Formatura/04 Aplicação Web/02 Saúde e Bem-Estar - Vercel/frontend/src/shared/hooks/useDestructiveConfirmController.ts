import { useCallback, useState } from "react";

export type DestructiveConfirmState<TPayload = unknown> = {
  open: boolean;
  title: string;
  description: string;
  confirmText: string;
  payload: TPayload | null;
};

type UseDestructiveConfirmControllerResult<TPayload> = {
  state: DestructiveConfirmState<TPayload>;
  openConfirm: (nextConfig?: Partial<DestructiveConfirmState<TPayload>>) => void;
  closeConfirm: () => void;
  updateConfirm: (patch?: Partial<DestructiveConfirmState<TPayload>>) => void;
};

export function useDestructiveConfirmController<TPayload = unknown>(
  initialState: Partial<DestructiveConfirmState<TPayload>> = {}
): UseDestructiveConfirmControllerResult<TPayload> {
  const [state, setState] = useState<DestructiveConfirmState<TPayload>>(() => ({
    open: false,
    title: "Confirmar ação",
    description: "",
    confirmText: "Confirmar",
    payload: null,
    ...initialState,
  }));

  const openConfirm = useCallback((nextConfig: Partial<DestructiveConfirmState<TPayload>> = {}) => {
    setState((current) => ({
      ...current,
      ...nextConfig,
      open: true,
    }));
  }, []);

  const closeConfirm = useCallback(() => {
    setState((current) => ({
      ...current,
      open: false,
      payload: null,
    }));
  }, []);

  const updateConfirm = useCallback((patch: Partial<DestructiveConfirmState<TPayload>> = {}) => {
    setState((current) => ({
      ...current,
      ...patch,
    }));
  }, []);

  return {
    state,
    openConfirm,
    closeConfirm,
    updateConfirm,
  };
}
