import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useAuth } from "@/shared/auth/AuthProvider";
import { ROUTES } from "@/shared/navigation/routes";
import { reportError } from "@/services/telemetry";
import { useConfirmableAction } from "@/shared/hooks/useConfirmableAction";
import { useExportReports } from "@/shared/hooks/useExportReports";
import { useAccountSettings } from "@/features/account/hooks/useAccountSettings";
import {
  ACCOUNT_SECTIONS,
  EMPTY_PREFS,
  EMPTY_PROFILE,
  type AccountNotificationPrefsForm,
  type AccountProfileForm,
  type NotificationCategoryKey,
  type NotificationChannelKey,
} from "@/features/account/types/account.constants";
import {
  buildAccountSnapshot,
  buildProfilePayload,
  EMPTY_ACTION_STATE,
  isPasswordFormValid,
  patchActionState,
  type AccountActionState,
  type AccountPasswordForm,
} from "@/features/account/utils/accountPage.controller.helpers";
import { isValidEmail, mapPlanStatus } from "@/features/account/utils/account.helpers";
import type { Identifier } from "@/types/global";

type AccountConfirmAction =
  | "clearLoginHistory"
  | "clearInvoiceHistory"
  | "closeAllSessions"
  | "cancelPlan"
  | "deleteAccount";

type AccountDirtyState = {
  profile: boolean;
  contact: boolean;
  prefs: boolean;
};

const INITIAL_DIRTY_STATE: Readonly<AccountDirtyState> = Object.freeze({
  profile: false,
  contact: false,
  prefs: false,
});

export function useAccountPageController() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { notify } = useNotify();
  const { exportCsv, exportPdf } = useExportReports();
  const {
    account,
    loading,
    refreshing,
    error,
    updateProfile,
    updateEmail,
    updatePassword,
    clearLoginHistory,
    updateNotificationPrefs,
    upgradePlan,
    cancelPlan,
    loadSessions,
    closeSession,
    closeAllSessions,
    clearInvoiceHistory,
    deleteAccount,
    downloadInvoice,
  } = useAccountSettings();

  const [profile, setProfile] = useState<AccountProfileForm>(EMPTY_PROFILE);
  const [passwordForm, setPasswordForm] = useState<AccountPasswordForm>({
    current: "",
    next: "",
    confirm: "",
  });
  const [prefs, setPrefs] = useState<AccountNotificationPrefsForm>(EMPTY_PREFS);
  const [pendingEmail, setPendingEmailState] = useState("");
  const [deletePwd, setDeletePwdState] = useState("");
  const [profileStatus, setProfileStatus] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  const [prefStatus, setPrefStatus] = useState("");
  const [actionState, setActionState] = useState<AccountActionState>(EMPTY_ACTION_STATE);
  const [dirtyState, setDirtyState] = useState<AccountDirtyState>(INITIAL_DIRTY_STATE);

  const accountConfirm = useConfirmableAction<AccountConfirmAction>({
    title: "Confirmar ação",
    confirmText: "Confirmar",
  });

  const accountSnapshot = useMemo(() => buildAccountSnapshot(account), [account]);

  useEffect(() => {
    if (!dirtyState.profile) {
      setProfile(accountSnapshot.profile);
    }

    if (!dirtyState.contact) {
      setPendingEmailState(accountSnapshot.pendingEmail);
    }

    if (!dirtyState.prefs) {
      setPrefs(accountSnapshot.prefs);
    }
  }, [
    accountSnapshot.pendingEmail,
    accountSnapshot.prefs,
    accountSnapshot.profile,
    dirtyState.contact,
    dirtyState.prefs,
    dirtyState.profile,
  ]);

  const planStatus = useMemo(() => mapPlanStatus(account?.plan), [account?.plan]);

  const handleError = useCallback(
    (err: unknown, fallback: string, action = ""): void => {
      reportError(err, {
        source: "useAccountPageController",
        action,
        fallback,
      });

      if (err instanceof Error && err.message.trim()) {
        notify(err.message, "error");
        return;
      }

      notify(fallback, "error");
    },
    [notify]
  );

  const setActionFlag = useCallback(
    <TKey extends keyof AccountActionState>(key: TKey, value: AccountActionState[TKey]): void => {
      setActionState(patchActionState(key, value));
    },
    []
  );

  const markDirty = useCallback((key: keyof AccountDirtyState): void => {
    setDirtyState((current) => (current[key] ? current : { ...current, [key]: true }));
  }, []);

  const resetDirty = useCallback((key: keyof AccountDirtyState): void => {
    setDirtyState((current) => (current[key] ? { ...current, [key]: false } : current));
  }, []);

  const onProfileFieldChange = useCallback(
    <TField extends keyof AccountProfileForm>(
      field: TField,
      value: AccountProfileForm[TField]
    ): void => {
      setProfile((current) => ({ ...current, [field]: value }));
      markDirty("profile");
    },
    [markDirty]
  );

  const onProfilePhoneChange = useCallback(
    (value: string): void => {
      onProfileFieldChange("phone", value);
    },
    [onProfileFieldChange]
  );

  const onPasswordFormChange = useCallback(
    <TField extends keyof AccountPasswordForm>(
      field: TField,
      value: AccountPasswordForm[TField]
    ): void => {
      setPasswordForm((current) => ({ ...current, [field]: value }));
    },
    []
  );

  const onToggleChannel = useCallback(
    (key: NotificationChannelKey, checked: boolean): void => {
      setPrefs((current) => ({
        ...current,
        channels: { ...current.channels, [key]: checked },
      }));
      markDirty("prefs");
    },
    [markDirty]
  );

  const onToggleCategory = useCallback(
    (key: NotificationCategoryKey, checked: boolean): void => {
      setPrefs((current) => ({
        ...current,
        categories: { ...current.categories, [key]: checked },
      }));
      markDirty("prefs");
    },
    [markDirty]
  );

  const onFrequencyChange = useCallback(
    (frequency: string): void => {
      setPrefs((current) => ({
        ...current,
        frequency,
      }));
      markDirty("prefs");
    },
    [markDirty]
  );

  const onPendingEmailChange = useCallback(
    (value: string): void => {
      setPendingEmailState(value);
      markDirty("contact");
    },
    [markDirty]
  );

  const onDeletePwdChange = useCallback((value: string): void => {
    setDeletePwdState(value);
  }, []);

  const onSaveProfile = useCallback(
    async (event: Pick<FormEvent, "preventDefault">): Promise<void> => {
      event.preventDefault();
      if (!profile.name.trim()) {
        notify("Informe seu nome.", "error");
        return;
      }

      setActionFlag("profile", true);
      try {
        await updateProfile(buildProfilePayload(profile));
        setProfileStatus("Perfil atualizado.");
        resetDirty("profile");
        notify("Perfil atualizado.", "success");
      } catch (err) {
        handleError(err, "Falha ao atualizar perfil.", "updateProfile");
      } finally {
        setActionFlag("profile", false);
      }
    },
    [handleError, notify, profile, resetDirty, setActionFlag, updateProfile]
  );

  const onSendEmailChange = useCallback(
    async (event?: Pick<FormEvent, "preventDefault"> | null): Promise<void> => {
      event?.preventDefault?.();
      const nextEmail = String(pendingEmail || "").trim();

      if (!isValidEmail(nextEmail)) {
        notify("Informe um e-mail válido.", "error");
        return;
      }

      setActionFlag("email", true);
      try {
        await updateEmail(nextEmail);
        setPendingEmailState(nextEmail);
        setEmailStatus(`Verifique o novo e-mail: ${nextEmail}`);
        resetDirty("contact");
        notify("Solicitação de troca de e-mail enviada.", "success");
      } catch (err) {
        handleError(err, "Falha ao solicitar troca de e-mail.", "updateEmail");
      } finally {
        setActionFlag("email", false);
      }
    },
    [handleError, notify, pendingEmail, resetDirty, setActionFlag, updateEmail]
  );

  const onStartPhoneChange = useCallback(
    async (event?: Pick<FormEvent, "preventDefault"> | null): Promise<void> => {
      event?.preventDefault?.();
      setActionFlag("phone", true);
      try {
        await updateProfile(buildProfilePayload(profile));
        resetDirty("profile");
        notify("Telefone atualizado.", "success");
      } catch (err) {
        handleError(err, "Falha ao atualizar telefone.", "updatePhone");
      } finally {
        setActionFlag("phone", false);
      }
    },
    [handleError, notify, profile, resetDirty, setActionFlag, updateProfile]
  );

  const onChangePassword = useCallback(async (): Promise<void> => {
    if (!isPasswordFormValid(passwordForm)) {
      notify("Confira os campos de senha.", "error");
      return;
    }

    setActionFlag("password", true);
    try {
      await updatePassword({ current: passwordForm.current, next: passwordForm.next });
      setPasswordForm({ current: "", next: "", confirm: "" });
      notify("Senha alterada.", "success");
    } catch (err) {
      handleError(err, "Falha ao alterar senha.", "updatePassword");
    } finally {
      setActionFlag("password", false);
    }
  }, [handleError, notify, passwordForm, setActionFlag, updatePassword]);

  const onRefreshSessions = useCallback(async (): Promise<void> => {
    setActionFlag("sessions", true);
    try {
      await loadSessions();
      notify("Sessões atualizadas.", "success");
    } catch (err) {
      handleError(err, "Falha ao atualizar sessões.", "loadSessions");
    } finally {
      setActionFlag("sessions", false);
    }
  }, [handleError, loadSessions, notify, setActionFlag]);

  const onCloseSession = useCallback(
    async (id: Identifier): Promise<void> => {
      setActionFlag("closeSessionId", String(id || ""));
      try {
        await closeSession(id);
        notify("Sessão encerrada.", "success");
      } catch (err) {
        handleError(err, "Falha ao encerrar sessão.", "closeSession");
      } finally {
        setActionFlag("closeSessionId", "");
      }
    },
    [closeSession, handleError, notify, setActionFlag]
  );

  const onClearLoginHistory = useCallback((): void => {
    accountConfirm.requestConfirm({
      title: "Limpar histórico de logins?",
      description:
        "Essa ação remove os registros de login exibidos nesta conta, mas não altera suas sessões ativas.",
      confirmText: "Limpar histórico",
      payload: "clearLoginHistory",
    });
  }, [accountConfirm]);

  const onCloseAllSessions = useCallback((): void => {
    accountConfirm.requestConfirm({
      title: "Encerrar outras sessões?",
      description:
        "Essa ação encerra todas as outras sessões ativas da sua conta, mantendo apenas este acesso atual.",
      confirmText: "Encerrar outras sessões",
      payload: "closeAllSessions",
    });
  }, [accountConfirm]);

  const onUpgradePlan = useCallback(async (): Promise<void> => {
    setActionFlag("upgradePlan", true);
    try {
      await upgradePlan();
      notify("Plano atualizado para Pro.", "success");
    } catch (err) {
      handleError(err, "Falha ao atualizar plano.", "upgradePlan");
    } finally {
      setActionFlag("upgradePlan", false);
    }
  }, [handleError, notify, setActionFlag, upgradePlan]);

  const onCancelPlan = useCallback((): void => {
    accountConfirm.requestConfirm({
      title: "Cancelar plano",
      description: "Deseja cancelar seu plano atual?",
      confirmText: "Cancelar plano",
      payload: "cancelPlan",
    });
  }, [accountConfirm]);

  const onClearInvoiceHistory = useCallback((): void => {
    accountConfirm.requestConfirm({
      title: "Limpar histórico de faturas?",
      description:
        "Essa ação remove permanentemente todas as faturas registradas nesta conta. O plano e o método de pagamento não serão alterados.",
      confirmText: "Limpar histórico",
      payload: "clearInvoiceHistory",
    });
  }, [accountConfirm]);

  const onDownloadInvoice = useCallback(
    async (id: Identifier): Promise<void> => {
      if (!id) return;

      setActionFlag("invoiceDownloadId", String(id));
      try {
        await downloadInvoice(id);
        notify("Download da fatura iniciado.", "success");
      } catch (err) {
        handleError(err, "Falha ao baixar fatura.", "downloadInvoice");
      } finally {
        setActionFlag("invoiceDownloadId", "");
      }
    },
    [downloadInvoice, handleError, notify, setActionFlag]
  );

  const onSavePrefs = useCallback(async (): Promise<void> => {
    setActionFlag("preferences", true);
    try {
      await updateNotificationPrefs(prefs);
      setPrefStatus("Preferências salvas.");
      resetDirty("prefs");
      notify("Preferências atualizadas.", "success");
    } catch (err) {
      handleError(err, "Falha ao salvar preferências.", "updatePreferences");
    } finally {
      setActionFlag("preferences", false);
    }
  }, [handleError, notify, prefs, resetDirty, setActionFlag, updateNotificationPrefs]);

  const onExportCsv = useCallback(async (): Promise<void> => {
    setActionFlag("exportCsv", true);
    try {
      await exportCsv();
      notify("Exportação CSV iniciada.", "success");
    } catch (err) {
      handleError(err, "Falha ao exportar CSV.", "exportCsv");
    } finally {
      setActionFlag("exportCsv", false);
    }
  }, [exportCsv, handleError, notify, setActionFlag]);

  const onExportPdf = useCallback(async (): Promise<void> => {
    setActionFlag("exportPdf", true);
    try {
      await exportPdf();
      notify("Exportação PDF iniciada.", "success");
    } catch (err) {
      handleError(err, "Falha ao exportar PDF.", "exportPdf");
    } finally {
      setActionFlag("exportPdf", false);
    }
  }, [exportPdf, handleError, notify, setActionFlag]);

  const onDeleteAccount = useCallback((): void => {
    if (!deletePwd) {
      notify("Informe a senha para excluir.", "error");
      return;
    }

    accountConfirm.requestConfirm({
      title: "Excluir conta",
      description: "Essa ação é irreversível e remove seus dados definitivamente.",
      confirmText: "Excluir conta",
      payload: "deleteAccount",
    });
  }, [accountConfirm, deletePwd, notify]);

  const onConfirmDialogAction = useCallback(async (): Promise<void> => {
    await accountConfirm.confirm(
      async (action) => {
        if (action === "clearLoginHistory") {
          setActionFlag("clearLoginHistory", true);
          try {
            await clearLoginHistory();
            notify("Histórico de logins limpo.", "success");
          } finally {
            setActionFlag("clearLoginHistory", false);
          }
          return;
        }

        if (action === "closeAllSessions") {
          setActionFlag("closeAllSessions", true);
          try {
            await closeAllSessions();
            notify("Outras sessões foram encerradas.", "success");
          } finally {
            setActionFlag("closeAllSessions", false);
          }
          return;
        }

        if (action === "clearInvoiceHistory") {
          setActionFlag("clearInvoiceHistory", true);
          try {
            await clearInvoiceHistory();
            notify("Histórico de faturas limpo.", "success");
          } finally {
            setActionFlag("clearInvoiceHistory", false);
          }
          return;
        }

        if (action === "cancelPlan") {
          setActionFlag("cancelPlan", true);
          try {
            await cancelPlan();
            notify("Plano cancelado.", "success");
          } finally {
            setActionFlag("cancelPlan", false);
          }
          return;
        }

        if (action === "deleteAccount") {
          setActionFlag("deleteAccount", true);
          try {
            await deleteAccount(deletePwd);
            await logout();
            navigate(ROUTES.login, { replace: true });
          } finally {
            setActionFlag("deleteAccount", false);
          }
        }
      },
      {
        onError: (err, action) => {
          if (action === "clearLoginHistory") {
            handleError(err, "Falha ao limpar histórico de logins.", "clearLoginHistory");
            return;
          }
          if (action === "closeAllSessions") {
            handleError(err, "Falha ao encerrar outras sessões.", "closeAllSessions");
            return;
          }
          if (action === "clearInvoiceHistory") {
            handleError(err, "Falha ao limpar histórico de faturas.", "clearInvoiceHistory");
            return;
          }
          if (action === "cancelPlan") {
            handleError(err, "Falha ao cancelar plano.", "cancelPlan");
            return;
          }
          if (action === "deleteAccount") {
            handleError(err, "Falha ao excluir conta.", "deleteAccount");
          }
        },
      }
    );
  }, [
    accountConfirm,
    cancelPlan,
    clearInvoiceHistory,
    clearLoginHistory,
    closeAllSessions,
    deleteAccount,
    deletePwd,
    handleError,
    logout,
    navigate,
    notify,
    setActionFlag,
  ]);

  const onCloseConfirmDialog = useCallback((): void => {
    accountConfirm.cancel();
  }, [accountConfirm]);

  const onUpdatePayment = useCallback(() => {
    notify("Atualização de cartão depende do backend de cobrança.", "info");
  }, [notify]);

  const onRemovePayment = useCallback(() => {
    notify("Método de pagamento removido localmente.", "info");
  }, [notify]);

  return {
    account,
    loading,
    refreshing,
    error,
    sections: ACCOUNT_SECTIONS,
    profile,
    passwordForm,
    prefs,
    pendingEmail,
    deletePwd,
    profileStatus,
    emailStatus,
    prefStatus,
    planStatus,
    actionState,
    confirmDialog: accountConfirm.dialog,
    onProfileFieldChange,
    onProfilePhoneChange,
    onPasswordFormChange,
    onToggleChannel,
    onToggleCategory,
    onFrequencyChange,
    onSaveProfile,
    onSendEmailChange,
    onStartPhoneChange,
    onChangePassword,
    onClearLoginHistory,
    onRefreshSessions,
    onCloseSession,
    onCloseAllSessions,
    onUpgradePlan,
    onCancelPlan,
    onClearInvoiceHistory,
    onDownloadInvoice,
    onSavePrefs,
    onExportCsv,
    onExportPdf,
    onDeleteAccount,
    onUpdatePayment,
    onRemovePayment,
    onConfirmDialogAction,
    onCloseConfirmDialog,
    setPendingEmail: onPendingEmailChange,
    setDeletePwd: onDeletePwdChange,
    notify,
  };
}
