export type AdminCriticalActionKey =
  | "toggleRole"
  | "toggleStatus"
  | "revokeSessions"
  | "resetPassword"
  | "restoreUser";

type BuildCriticalConfirmOptions = {
  selectedRole?: string;
  selectedStatus?: string;
};

type CriticalConfirmRequest = {
  title: string;
  description: string;
  confirmText: string;
  payload: AdminCriticalActionKey;
};

type CriticalActionHandlers = {
  onToggleRole?: () => Promise<unknown> | unknown;
  onToggleStatus?: () => Promise<unknown> | unknown;
  onRevokeSessions?: () => Promise<unknown> | unknown;
  onResetPassword?: () => Promise<unknown> | unknown;
  onRestore?: () => Promise<unknown> | unknown;
};

export function buildCriticalConfirmRequest(
  actionKey: AdminCriticalActionKey,
  { selectedRole }: BuildCriticalConfirmOptions = {}
): CriticalConfirmRequest | null {
  if (actionKey === "toggleRole") {
    const nextRole = selectedRole === "admin" ? "usuário" : "admin";
    return {
      title: "Alterar papel do usuário",
      description: `Deseja alterar o papel para ${nextRole}?`,
      confirmText: "Alterar papel",
      payload: actionKey,
    };
  }

  if (actionKey === "toggleStatus") {
    return {
      title: "Alterar status da conta",
      description: "Deseja alternar o status da conta selecionada?",
      confirmText: "Alterar status",
      payload: actionKey,
    };
  }

  if (actionKey === "revokeSessions") {
    return {
      title: "Revogar sessões",
      description: "Deseja revogar todas as sessões ativas do usuário selecionado?",
      confirmText: "Revogar sessões",
      payload: actionKey,
    };
  }

  if (actionKey === "resetPassword") {
    return {
      title: "Resetar senha",
      description: "Deseja disparar a redefinição de senha para o usuário selecionado?",
      confirmText: "Resetar senha",
      payload: actionKey,
    };
  }

  if (actionKey === "restoreUser") {
    return {
      title: "Restaurar conta",
      description: "Deseja restaurar a conta atualmente em soft delete?",
      confirmText: "Restaurar conta",
      payload: actionKey,
    };
  }

  return null;
}

export async function runCriticalAction(
  actionKey: AdminCriticalActionKey,
  handlers: CriticalActionHandlers = {}
) {
  if (actionKey === "toggleRole") return handlers.onToggleRole?.();
  if (actionKey === "toggleStatus") return handlers.onToggleStatus?.();
  if (actionKey === "revokeSessions") return handlers.onRevokeSessions?.();
  if (actionKey === "resetPassword") return handlers.onResetPassword?.();
  if (actionKey === "restoreUser") return handlers.onRestore?.();
  return undefined;
}
