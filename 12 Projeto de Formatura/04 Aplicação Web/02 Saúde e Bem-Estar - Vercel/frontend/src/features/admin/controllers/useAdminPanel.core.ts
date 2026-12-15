import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/features/admin/services/adminApi";
import { queryKeys } from "@/services/api/queryKeys";
import {
  mapAdminAuditItemDtoToModel,
  mapAdminDiagnosticDtoToModel,
  mapAdminSummaryDtoToModel,
  mapAdminUserDetailDtoToModel,
  mapAdminUserListItemDtoToModel,
} from "@/features/admin/services/adminMappers";
import type { Identifier } from "@/types/global";
import type {
  AdminAuditModel,
  AdminDiagnosticModel,
  AdminSummaryModel,
  AdminUserDetailModel,
  AdminUserListItemModel,
} from "@/types/models";
import type {
  AdminActionWithId,
  AdminAuditFilters,
  AdminDeleteUserInput,
  AdminMaintenanceInput,
  AdminMaintenanceScope,
  AdminUpdateInvoiceStatusInput,
  AdminUpdatePlanInput,
  AdminUsersFilters,
} from "@/types/ui";

type AdminUsersListPayload = Awaited<ReturnType<typeof adminApi.listUsers>>;
type AdminAuditListPayload = Awaited<ReturnType<typeof adminApi.listAudit>>;
type AdminStepUpPayload = Awaited<ReturnType<typeof adminApi.confirmStepUp>>;
type ErrorWithCode = Error & { code?: string };

const DEFAULT_USERS_FILTERS: AdminUsersFilters = {
  page: 1,
  limit: 25,
  term: "",
  role: "",
  planStatus: "",
  accountStatus: "",
  includeDeleted: false,
};

const DEFAULT_AUDIT_FILTERS: AdminAuditFilters = {
  page: 1,
  limit: 25,
  action: "",
  status: "",
  adminId: "",
  targetId: "",
  startDate: "",
  endDate: "",
};

export const ADMIN_DEFAULT_USERS_FILTERS = DEFAULT_USERS_FILTERS;
export const ADMIN_DEFAULT_AUDIT_FILTERS = DEFAULT_AUDIT_FILTERS;

type StepUpState = {
  token: string;
  expiresAt: number;
};

type ChangeRolePayload = {
  id: Identifier;
  role: string;
  reason?: string;
};

type ChangeStatusPayload = {
  id: Identifier;
  status: string;
  reason?: string;
};

type ActionWithReason = {
  reason?: string;
};

type ResetPasswordActionPayload = {
  id: Identifier;
  reason?: string;
  channel?: string;
};

type MaintenanceActionPayload = {
  id: Identifier;
  payload: AdminMaintenanceInput;
  endpoint: "markNotifications" | "deleteNotifications" | "deleteLogins" | "deleteSessions" | "cleanData";
};

function toMaintenancePayload(input: AdminMaintenanceInput) {
  return {
    acao: input.action,
    ...(input.module ? { modulo: input.module } : {}),
    ...(input.startDate ? { de: input.startDate } : {}),
    ...(input.endDate ? { ate: input.endDate } : {}),
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.expectedCount != null ? { expectedCount: input.expectedCount } : {}),
    ...(input.confirmation ? { confirmation: input.confirmation } : {}),
    ...(input.confirmEmail ? { confirmEmail: input.confirmEmail } : {}),
  };
}

function toErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  const message = getStringField(error, "message");
  if (message) return message;
  return fallbackMessage;
}

function getErrorCode(error: unknown): string {
  const code = getStringField(error, "code");
  if (code) return code.toUpperCase();
  return "";
}

function getErrorStatus(error: unknown): number {
  if (!isObjectLike(error)) return 0;
  const value = Number(Reflect.get(error, "status"));
  return Number.isFinite(value) ? value : 0;
}

function createStepUpRequiredError(): ErrorWithCode {
  return Object.assign(new Error("Confirme sua senha administrativa para executar esta ação."), {
    code: "STEP_UP_OBRIGATORIO",
  });
}

function parseStepUpExpiration(value: unknown): number {
  const parsed = new Date(String(value || "")).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeOptionalString(value?: string): string | undefined {
  if (value == null) return undefined;
  const normalized = String(value).trim();
  return normalized ? normalized : undefined;
}

function withOptionalReason(reason?: string): ActionWithReason {
  const normalizedReason = normalizeOptionalString(reason);
  return normalizedReason ? { reason: normalizedReason } : {};
}

function withOptionalChannel(channel?: string): { channel?: string } {
  const normalizedChannel = normalizeOptionalString(channel);
  return normalizedChannel ? { channel: normalizedChannel } : {};
}

function isObjectLike(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

function getStringField(source: unknown, key: string): string {
  if (!isObjectLike(source)) return "";
  const value = Reflect.get(source, key);
  return typeof value === "string" && value.trim() ? value : "";
}

function toUsersPayload(data: AdminUsersListPayload | undefined): AdminUsersListPayload {
  if (!data) return { items: [], total: 0 };
  return {
    ...data,
    items: data.items || [],
    total: Number(data.total || 0),
  };
}

function toAuditPayload(data: AdminAuditListPayload | undefined): AdminAuditListPayload {
  if (!data) return { items: [], total: 0 };
  return {
    ...data,
    items: data.items || [],
    total: Number(data.total || 0),
  };
}

export function useAdminPanel() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<AdminUsersFilters>(DEFAULT_USERS_FILTERS);
  const [auditFilters, setAuditFilters] = useState<AdminAuditFilters>(DEFAULT_AUDIT_FILTERS);
  const [selectedUserId, setSelectedUserId] = useState<Identifier | null>(null);
  const [actionError, setActionError] = useState("");
  const [stepUpState, setStepUpState] = useState<StepUpState>({ token: "", expiresAt: 0 });
  const [stepUpActive, setStepUpActive] = useState(false);
  const stepUpRef = useRef<StepUpState>({ token: "", expiresAt: 0 });

  const summaryQuery = useQuery({
    queryKey: queryKeys.adminSummary,
    queryFn: adminApi.getSummary,
  });

  const usersQuery = useQuery({
    queryKey: [...queryKeys.adminUsers, filters],
    queryFn: () => adminApi.listUsers(filters),
  });

  const usersPayload = useMemo(() => toUsersPayload(usersQuery.data), [usersQuery.data]);
  const users = useMemo<AdminUserListItemModel[]>(
    () => usersPayload.items.map((item) => mapAdminUserListItemDtoToModel(item)),
    [usersPayload.items]
  );
  const usersTotal = usersPayload.total;

  useEffect(() => {
    if (!usersQuery.isSuccess) return;
    if (!users.length) {
      setSelectedUserId(null);
      return;
    }

    const selectedExists = users.some(
      (item) => String(item.id) === String(selectedUserId)
    );
    if (!selectedExists) {
      setSelectedUserId(null);
    }
  }, [selectedUserId, users, usersQuery.isSuccess]);

  useEffect(() => {
    if (usersQuery.isSuccess && !users.length && usersTotal > 0 && filters.page > 1) {
      setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }));
    }
  }, [filters.page, users.length, usersQuery.isSuccess, usersTotal]);

  const detailQuery = useQuery({
    queryKey: [...queryKeys.adminUserDetail, selectedUserId],
    queryFn: () => {
      if (!selectedUserId) throw new Error("Usuário não selecionado.");
      return adminApi.getUserDetail(selectedUserId);
    },
    enabled: Boolean(selectedUserId),
  });

  const diagnosticQuery = useQuery({
    queryKey: [...queryKeys.adminUserDiagnostic, selectedUserId],
    queryFn: () => {
      if (!selectedUserId) throw new Error("Usuário não selecionado.");
      return adminApi.getUserDiagnostic(selectedUserId);
    },
    enabled: Boolean(selectedUserId),
  });

  const auditQuery = useQuery({
    queryKey: [...queryKeys.adminAudit, auditFilters],
    queryFn: () => adminApi.listAudit(auditFilters),
  });

  useEffect(() => {
    if (!stepUpState.token) {
      stepUpRef.current = { token: "", expiresAt: 0 };
      setStepUpActive(false);
      return undefined;
    }

    const now = Date.now();
    if (now >= stepUpState.expiresAt) {
      stepUpRef.current = { token: "", expiresAt: 0 };
      setStepUpState({ token: "", expiresAt: 0 });
      setStepUpActive(false);
      return undefined;
    }

    setStepUpActive(true);
    const timeoutMs = stepUpState.expiresAt - now;
    const timer = window.setTimeout(() => {
      stepUpRef.current = { token: "", expiresAt: 0 };
      setStepUpState({ token: "", expiresAt: 0 });
      setStepUpActive(false);
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [stepUpState.expiresAt, stepUpState.token]);

  async function refreshAll() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSummary }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminUserDetail }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminUserDiagnostic }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminAudit }),
    ]);
  }

  function clearStepUp() {
    stepUpRef.current = { token: "", expiresAt: 0 };
    setStepUpState({ token: "", expiresAt: 0 });
  }

  function getStepUpTokenOrThrow(): string {
    const current = stepUpRef.current;
    if (!current.token || current.expiresAt <= Date.now()) {
      clearStepUp();
      throw createStepUpRequiredError();
    }
    return current.token;
  }

  function handleMutationError(error: unknown, fallbackMessage: string) {
    const code = getErrorCode(error);
    const status = getErrorStatus(error);
    if (code.startsWith("STEP_UP")) {
      clearStepUp();
      setActionError(toErrorMessage(error, "A confirmacao administrativa expirou ou e invalida."));
      return;
    }
    if (status === 401) {
      clearStepUp();
      setActionError("Sua sessao expirou. Entre novamente para continuar.");
      return;
    }
    if (status === 403) {
      setActionError(toErrorMessage(error, "Acesso administrativo negado para esta acao."));
      return;
    }
    setActionError(toErrorMessage(error, fallbackMessage));
  }

  const confirmStepUpMutation = useMutation({
    mutationFn: adminApi.confirmStepUp,
    onError: (error: unknown) =>
      handleMutationError(error, "Falha ao confirmar senha administrativa."),
  });

  const inviteAdminMutation = useMutation({
    mutationFn: ({ email, reason }: { email: string; reason: string }) =>
      adminApi.inviteAdmin(email, reason, getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) =>
      handleMutationError(error, "Falha ao promover administrador."),
  });

  const changeRoleMutation = useMutation({
    mutationFn: ({ id, role, reason }: ChangeRolePayload) =>
      adminApi.changeUserRole(id, role, withOptionalReason(reason), getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao atualizar papel."),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, reason }: ChangeStatusPayload) =>
      adminApi.updateUserStatus(
        id,
        { status, ...withOptionalReason(reason) },
        getStepUpTokenOrThrow()
      ),
    onSuccess: refreshAll,
    onError: (error: unknown) =>
      handleMutationError(error, "Falha ao atualizar status da conta."),
  });

  const restoreUserMutation = useMutation({
    mutationFn: ({ id, reason }: { id: Identifier; reason?: string }) =>
      adminApi.restoreUser(id, withOptionalReason(reason), getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao restaurar usuário."),
  });

  const revokeSessionsMutation = useMutation({
    mutationFn: ({ id, reason }: { id: Identifier; reason?: string }) =>
      adminApi.revokeAllSessions(id, withOptionalReason(reason), getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao revogar sessões."),
  });

  const deleteUserMutation = useMutation({
    mutationFn: ({ id, payload }: AdminActionWithId<AdminDeleteUserInput>) =>
      adminApi.deleteUser(id, payload, getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) =>
      handleMutationError(error, "Falha ao mover usuário para soft delete."),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, reason, channel }: ResetPasswordActionPayload) =>
      adminApi.resetUserPassword(
        id,
        { ...withOptionalReason(reason), ...withOptionalChannel(channel) },
        getStepUpTokenOrThrow()
      ),
    onSuccess: refreshAll,
    onError: (error: unknown) =>
      handleMutationError(error, "Falha ao disparar reset de senha."),
  });

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, payload }: AdminActionWithId<AdminUpdatePlanInput>) =>
      adminApi.updateUserPlan(id, payload, getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao atualizar plano."),
  });

  const updateInvoiceStatusMutation = useMutation({
    mutationFn: ({ id, payload }: AdminActionWithId<AdminUpdateInvoiceStatusInput>) =>
      adminApi.updateInvoiceStatus(id, payload, getStepUpTokenOrThrow()),
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao atualizar fatura."),
  });

  const maintenancePreflightMutation = useMutation({
    mutationFn: ({ id, scope }: { id: Identifier; scope: AdminMaintenanceScope }) =>
      adminApi.maintenancePreflight(id, {
        acao: scope.action,
        ...(scope.module ? { modulo: scope.module } : {}),
        ...(scope.startDate ? { de: scope.startDate } : {}),
        ...(scope.endDate ? { ate: scope.endDate } : {}),
      }),
    onError: (error: unknown) => handleMutationError(error, "Falha ao calcular prévia da manutenção."),
  });

  const maintenanceMutation = useMutation({
    mutationFn: ({ id, payload, endpoint }: MaintenanceActionPayload) => {
      const body = toMaintenancePayload(payload);
      const token = getStepUpTokenOrThrow();
      if (endpoint === "markNotifications") return adminApi.markAllNotificationsRead(id, body, token);
      if (endpoint === "deleteNotifications") return adminApi.deleteReadNotifications(id, body, token);
      if (endpoint === "deleteLogins") return adminApi.deleteLoginHistory(id, body, token);
      if (endpoint === "deleteSessions") return adminApi.deleteRevokedSessions(id, body, token);
      return adminApi.cleanUserData(id, body, token);
    },
    onSuccess: refreshAll,
    onError: (error: unknown) => handleMutationError(error, "Falha ao executar manutenção."),
  });

  function updateFilters(partial: Partial<AdminUsersFilters> = {}) {
    setFilters((current) => ({
      ...current,
      ...partial,
      page:
        partial.page != null
          ? Number(partial.page) || 1
          : partial.term !== undefined ||
              partial.role !== undefined ||
              partial.planStatus !== undefined ||
              partial.accountStatus !== undefined ||
              partial.includeDeleted !== undefined
            ? 1
            : current.page,
    }));
  }

  function updateAuditFilters(partial: Partial<AdminAuditFilters> = {}) {
    setAuditFilters((current) => ({
      ...current,
      ...partial,
      page:
        partial.page != null
          ? Number(partial.page) || 1
          : partial.action !== undefined ||
              partial.status !== undefined ||
              partial.adminId !== undefined ||
              partial.targetId !== undefined ||
              partial.startDate !== undefined ||
              partial.endDate !== undefined
            ? 1
            : current.page,
    }));
  }

  async function confirmStepUp(password: string) {
    setActionError("");
    const response = await confirmStepUpMutation.mutateAsync({ password });
    const stepUp: AdminStepUpPayload = response || {};
    const nextStepUp = {
      token: String(stepUp.step_up_token || ""),
      expiresAt: parseStepUpExpiration(stepUp.expira_em),
    };
    stepUpRef.current = nextStepUp;
    setStepUpState(nextStepUp);
    return response;
  }

  async function inviteAdmin(email: string, reason: string) {
    setActionError("");
    return inviteAdminMutation.mutateAsync({ email, reason });
  }

  async function changeRole(id: Identifier, role: string, reason?: string) {
    setActionError("");
    const payload: ChangeRolePayload = {
      id,
      role,
      ...withOptionalReason(reason),
    };
    return changeRoleMutation.mutateAsync(payload);
  }

  async function updateUserStatus(id: Identifier, status: string, reason?: string) {
    setActionError("");
    const payload: ChangeStatusPayload = {
      id,
      status,
      ...withOptionalReason(reason),
    };
    return updateStatusMutation.mutateAsync(payload);
  }

  async function restoreUser(id: Identifier, reason?: string) {
    setActionError("");
    return restoreUserMutation.mutateAsync({ id, ...withOptionalReason(reason) });
  }

  async function revokeSessions(id: Identifier, reason?: string) {
    setActionError("");
    return revokeSessionsMutation.mutateAsync({ id, ...withOptionalReason(reason) });
  }

  async function deleteUser(id: Identifier, payload: AdminDeleteUserInput) {
    setActionError("");
    return deleteUserMutation.mutateAsync({ id, payload });
  }

  async function resetUserPassword(id: Identifier, reason?: string, channel = "web") {
    setActionError("");
    return resetPasswordMutation.mutateAsync({
      id,
      ...withOptionalReason(reason),
      ...withOptionalChannel(channel),
    });
  }

  async function updateUserPlan(id: Identifier, payload: AdminUpdatePlanInput) {
    setActionError("");
    return updatePlanMutation.mutateAsync({ id, payload });
  }

  async function updateInvoiceStatus(id: Identifier, payload: AdminUpdateInvoiceStatusInput) {
    setActionError("");
    return updateInvoiceStatusMutation.mutateAsync({ id, payload });
  }

  async function exportAuditCsv() {
    return adminApi.exportAuditCsv(auditFilters);
  }

  async function maintenancePreflight(id: Identifier, scope: AdminMaintenanceScope) {
    setActionError("");
    return maintenancePreflightMutation.mutateAsync({ id, scope });
  }

  async function executeMaintenance(
    id: Identifier,
    payload: AdminMaintenanceInput,
    endpoint: MaintenanceActionPayload["endpoint"]
  ) {
    setActionError("");
    return maintenanceMutation.mutateAsync({ id, payload, endpoint });
  }

  const summary = useMemo<AdminSummaryModel | null>(
    () => (summaryQuery.data ? mapAdminSummaryDtoToModel(summaryQuery.data) : null),
    [summaryQuery.data]
  );

  const selectedUser = useMemo<AdminUserDetailModel | null>(() => {
    return detailQuery.data ? mapAdminUserDetailDtoToModel(detailQuery.data) : null;
  }, [detailQuery.data]);

  const diagnostic = useMemo<AdminDiagnosticModel | null>(
    () => (diagnosticQuery.data ? mapAdminDiagnosticDtoToModel(diagnosticQuery.data) : null),
    [diagnosticQuery.data]
  );

  const auditPayload = useMemo(() => toAuditPayload(auditQuery.data), [auditQuery.data]);
  const audit = useMemo<AdminAuditModel[]>(
    () => auditPayload.items.map((item) => mapAdminAuditItemDtoToModel(item)),
    [auditPayload.items]
  );

  return {
    filters,
    auditFilters,
    users,
    usersTotal,
    selectedUserId,
    selectedUser,
    diagnostic,
    summary,
    audit,
    auditTotal: auditPayload.total,
    usersPage: Number(usersPayload.pagina || filters.page),
    usersLimit: Number(usersPayload.limite || filters.limit),
    auditPage: Number(auditPayload.pagina || auditFilters.page),
    auditLimit: Number(auditPayload.limite || auditFilters.limit),
    stepUp: {
      active: stepUpActive,
      expiresAt: stepUpState.expiresAt,
    },
    loading:
      summaryQuery.isLoading || usersQuery.isLoading || auditQuery.isLoading || detailQuery.isLoading,
    refreshing:
      summaryQuery.isFetching ||
      usersQuery.isFetching ||
      auditQuery.isFetching ||
      detailQuery.isFetching ||
      diagnosticQuery.isFetching ||
      confirmStepUpMutation.isPending ||
      inviteAdminMutation.isPending ||
      changeRoleMutation.isPending ||
      updateStatusMutation.isPending ||
      restoreUserMutation.isPending ||
      revokeSessionsMutation.isPending ||
      deleteUserMutation.isPending ||
      resetPasswordMutation.isPending ||
      updatePlanMutation.isPending ||
      updateInvoiceStatusMutation.isPending ||
      maintenancePreflightMutation.isPending ||
      maintenanceMutation.isPending,
    states: {
      summary: { loading: summaryQuery.isLoading, fetching: summaryQuery.isFetching, error: summaryQuery.error?.message || "" },
      users: { loading: usersQuery.isLoading, fetching: usersQuery.isFetching, error: usersQuery.error?.message || "" },
      detail: { loading: detailQuery.isLoading, fetching: detailQuery.isFetching, error: detailQuery.error?.message || "" },
      diagnostic: { loading: diagnosticQuery.isLoading, fetching: diagnosticQuery.isFetching, error: diagnosticQuery.error?.message || "" },
      audit: { loading: auditQuery.isLoading, fetching: auditQuery.isFetching, error: auditQuery.error?.message || "" },
      action: { loading: maintenanceMutation.isPending || maintenancePreflightMutation.isPending, error: actionError },
    },
    error:
      actionError ||
      summaryQuery.error?.message ||
      usersQuery.error?.message ||
      detailQuery.error?.message ||
      auditQuery.error?.message ||
      "",
    setSelectedUserId,
    updateFilters,
    updateAuditFilters,
    clearFilters: () => setFilters(DEFAULT_USERS_FILTERS),
    clearAuditFilters: () => setAuditFilters(DEFAULT_AUDIT_FILTERS),
    confirmStepUp,
    clearStepUp,
    inviteAdmin,
    changeRole,
    updateUserStatus,
    restoreUser,
    revokeSessions,
    deleteUser,
    resetUserPassword,
    updateUserPlan,
    updateInvoiceStatus,
    exportAuditCsv,
    maintenancePreflight,
    executeMaintenance,
    reloadSummary: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminSummary }),
    reloadUsers: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminUsers }),
    reloadDetail: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.adminUserDetail }),
      queryClient.invalidateQueries({ queryKey: queryKeys.adminUserDiagnostic }),
    ]),
    reloadAudit: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminAudit }),
    reload: refreshAll,
  };
}
