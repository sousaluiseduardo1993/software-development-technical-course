import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Identifier } from "@/types/global";
import type { AccountModel } from "@/types/models";
import type { AccountNotificationPrefsInput, AccountPasswordInput, AccountProfileInput } from "@/types/ui";
import {
  accountApi,
  buildAccountNotificationPrefsPayload,
  buildAccountProfilePayload,
  normalizeAccount,
} from "@/features/account/services/accountApi";
import { queryKeys } from "@/services/api/queryKeys";

function resolveErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return fallback;
}

function resolveAccountPayload(data: unknown): unknown {
  if (typeof data !== "object" || data === null) return data ?? {};
  if (!("account" in data)) return data;
  const account = (data as { account?: unknown }).account;
  return account ?? data;
}

export function useAccountSettings() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");

  const query = useQuery({
    queryKey: queryKeys.account,
    queryFn: accountApi.get,
  });

  const refreshAccount = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.account }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  };

  const updateProfileMutation = useMutation({
    mutationFn: (payload: AccountProfileInput) =>
      accountApi.updateProfile(buildAccountProfilePayload(payload)),
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao atualizar perfil.")),
  });

  const updateEmailMutation = useMutation({
    mutationFn: accountApi.updateEmail,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao atualizar e-mail.")),
  });

  const updatePasswordMutation = useMutation({
    mutationFn: accountApi.updatePassword,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao atualizar senha.")),
  });

  const clearLoginHistoryMutation = useMutation({
    mutationFn: accountApi.clearLoginHistory,
    onSuccess: refreshAccount,
    onError: (error: unknown) =>
      setActionError(resolveErrorMessage(error, "Falha ao limpar histórico de logins.")),
  });

  const updateNotificationPrefsMutation = useMutation({
    mutationFn: (payload: AccountNotificationPrefsInput) =>
      accountApi.updateNotificationPrefs(buildAccountNotificationPrefsPayload(payload)),
    onSuccess: refreshAccount,
    onError: (error: unknown) =>
      setActionError(resolveErrorMessage(error, "Falha ao atualizar preferências.")),
  });

  const upgradePlanMutation = useMutation({
    mutationFn: accountApi.upgrade,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao atualizar plano.")),
  });

  const cancelPlanMutation = useMutation({
    mutationFn: accountApi.cancelPlan,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao cancelar plano.")),
  });

  const listSessionsMutation = useMutation({
    mutationFn: accountApi.listSessions,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao carregar sessões.")),
  });

  const closeSessionMutation = useMutation({
    mutationFn: accountApi.closeSession,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao encerrar sessão.")),
  });

  const closeAllSessionsMutation = useMutation({
    mutationFn: accountApi.closeAllSessions,
    onSuccess: refreshAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao encerrar sessões.")),
  });

  const clearInvoiceHistoryMutation = useMutation({
    mutationFn: accountApi.clearInvoiceHistory,
    onSuccess: refreshAccount,
    onError: (error: unknown) =>
      setActionError(resolveErrorMessage(error, "Falha ao limpar histórico de faturas.")),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: accountApi.deleteAccount,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao excluir conta.")),
  });

  const downloadInvoiceMutation = useMutation({
    mutationFn: accountApi.downloadInvoice,
    onError: (error: unknown) => setActionError(resolveErrorMessage(error, "Falha ao baixar fatura.")),
  });

  async function updateProfile(payload: AccountProfileInput) {
    setActionError("");
    return updateProfileMutation.mutateAsync(payload);
  }

  async function updateEmail(email: string) {
    setActionError("");
    return updateEmailMutation.mutateAsync(email);
  }

  async function updatePassword(payload: AccountPasswordInput) {
    setActionError("");
    return updatePasswordMutation.mutateAsync(payload);
  }

  async function clearLoginHistory() {
    setActionError("");
    return clearLoginHistoryMutation.mutateAsync();
  }

  async function updateNotificationPrefs(payload: AccountNotificationPrefsInput) {
    setActionError("");
    return updateNotificationPrefsMutation.mutateAsync(payload);
  }

  async function upgradePlan() {
    setActionError("");
    return upgradePlanMutation.mutateAsync();
  }

  async function cancelPlan() {
    setActionError("");
    return cancelPlanMutation.mutateAsync();
  }

  async function loadSessions() {
    setActionError("");
    return listSessionsMutation.mutateAsync();
  }

  async function closeSession(id: Identifier) {
    setActionError("");
    return closeSessionMutation.mutateAsync(id);
  }

  async function closeAllSessions() {
    setActionError("");
    return closeAllSessionsMutation.mutateAsync();
  }

  async function clearInvoiceHistory() {
    setActionError("");
    return clearInvoiceHistoryMutation.mutateAsync();
  }

  async function deleteAccount(password: string) {
    setActionError("");
    return deleteAccountMutation.mutateAsync(password);
  }

  async function downloadInvoice(id: Identifier) {
    setActionError("");
    return downloadInvoiceMutation.mutateAsync(id);
  }

  const account = useMemo<AccountModel>(() => {
    const raw = resolveAccountPayload(query.data);
    return normalizeAccount(raw);
  }, [query.data]);

  const refreshing =
    updateProfileMutation.isPending ||
    updateEmailMutation.isPending ||
    updatePasswordMutation.isPending ||
    clearLoginHistoryMutation.isPending ||
    updateNotificationPrefsMutation.isPending ||
    upgradePlanMutation.isPending ||
    cancelPlanMutation.isPending ||
    listSessionsMutation.isPending ||
    closeSessionMutation.isPending ||
    closeAllSessionsMutation.isPending ||
    clearInvoiceHistoryMutation.isPending ||
    deleteAccountMutation.isPending ||
    downloadInvoiceMutation.isPending;

  return {
    account,
    loading: query.isLoading,
    refreshing,
    error: actionError || query.error?.message || "",
    load: () => query.refetch(),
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
  };
}
