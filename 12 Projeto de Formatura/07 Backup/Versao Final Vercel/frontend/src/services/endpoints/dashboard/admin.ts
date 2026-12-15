import { apiClient } from "@/services/api/client";
import type {
  AdminActionResponseDto,
  AdminAuditListResponseDto,
  AdminDeleteUserPayload,
  AdminDiagnosticDto,
  AdminMaintenancePayload,
  AdminMaintenancePreflightDto,
  AdminMaintenanceScopeDto,
  AdminResetPasswordPayload,
  AdminRoleChangePayload,
  AdminStatusChangePayload,
  AdminStepUpResponseDto,
  AdminSummaryDto,
  AdminUpdateInvoiceStatusPayload,
  AdminUpdatePlanPayload,
  AdminUserDetailDto,
  AdminUsersListResponseDto,
  HttpHeaders,
  Identifier,
} from "@/types/api";
import type { AdminAuditFilters, AdminUsersFilters } from "@/types/ui";

type QueryValue = string | number | boolean | null | undefined;
type QueryEntries = Array<readonly [key: string, value: QueryValue]>;

function toQueryString(entries: QueryEntries): string {
  const search = new URLSearchParams();

  for (const [key, value] of entries) {
    if (value == null) continue;
    if (typeof value === "boolean") {
      if (!value) continue;
      search.set(key, "true");
      continue;
    }

    const normalized = String(value).trim();
    if (!normalized) continue;
    search.set(key, normalized);
  }

  const output = search.toString();
  return output ? `?${output}` : "";
}

function withStepUpHeader(stepUpToken = "", headers: HttpHeaders = {}): HttpHeaders {
  const token = String(stepUpToken || "").trim();
  if (!token) return headers;
  return {
    ...headers,
    "X-Admin-Step-Up": token,
  };
}

function toMaintenanceBody(payload: AdminMaintenancePayload | AdminMaintenanceScopeDto = {}) {
  const input = payload as AdminMaintenancePayload;
  return {
    acao: payload.acao,
    modulo: payload.modulo,
    de: payload.de,
    ate: payload.ate,
    motivo: input.reason,
    total_esperado: input.expectedCount,
    confirmacao: input.confirmation,
    email_confirmacao: input.confirmEmail,
  };
}

export const adminEndpoints = {
  async getSummary() {
    return apiClient.request<AdminSummaryDto>("/admin/resumo", { method: "GET" });
  },

  async listUsers(filters: Partial<AdminUsersFilters> = {}) {
    const query = toQueryString([
      ["pagina", filters.page || 1],
      ["limite", filters.limit || 25],
      ["termo", filters.term || ""],
      ["papel", filters.role || ""],
      ["status_plano", filters.planStatus || ""],
      ["status_conta", filters.accountStatus || ""],
      ["incluir_excluidos", Boolean(filters.includeDeleted)],
    ]);
    return apiClient.request<AdminUsersListResponseDto>(`/admin/usuarios${query}`, { method: "GET" });
  },

  async getUserDetail(id: Identifier | null) {
    return apiClient.request<AdminUserDetailDto>(`/admin/usuarios/${id}`, { method: "GET" });
  },

  async getUserDiagnostic(id: Identifier) {
    return apiClient.request<AdminDiagnosticDto>(`/admin/usuarios/${id}/diagnostico`, { method: "GET" });
  },

  async confirmStepUp(credentials: { password: string }) {
    return apiClient.request<AdminStepUpResponseDto>("/admin/step-up/confirmar-senha", {
      method: "POST",
      body: { senha: credentials.password },
    });
  },

  async changeUserRole(
    id: Identifier,
    role: string,
    payload: AdminRoleChangePayload = {},
    stepUpToken = ""
  ) {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/papel`, {
      method: "PUT",
      headers: withStepUpHeader(stepUpToken),
      body: {
        papel: role,
        motivo: payload.reason,
      },
    });
  },

  async updateUserStatus(
    id: Identifier,
    payload: AdminStatusChangePayload = {},
    stepUpToken = ""
  ) {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/status`, {
      method: "PUT",
      headers: withStepUpHeader(stepUpToken),
      body: {
        status: payload.status,
        motivo: payload.reason,
      },
    });
  },

  async restoreUser(id: Identifier, payload: AdminRoleChangePayload = {}, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/restaurar`, {
      method: "POST",
      headers: withStepUpHeader(stepUpToken),
      body: {
        motivo: payload.reason,
      },
    });
  },

  async revokeAllSessions(id: Identifier, payload: AdminRoleChangePayload = {}, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/sessoes/revogar-todas`, {
      method: "POST",
      headers: withStepUpHeader(stepUpToken),
      body: {
        motivo: payload.reason,
      },
    });
  },

  async deleteUser(id: Identifier, payload: AdminDeleteUserPayload = {}, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}`, {
      method: "DELETE",
      headers: withStepUpHeader(stepUpToken),
      body: {
        confirmacao: payload.confirmation,
        email_confirmacao: payload.confirmEmail,
        motivo: payload.reason,
      },
    });
  },

  async resetUserPassword(
    id: Identifier,
    payload: AdminResetPasswordPayload = {},
    stepUpToken = ""
  ) {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/resetar-senha`, {
      method: "POST",
      headers: withStepUpHeader(stepUpToken),
      body: {
        motivo: payload.reason,
        canal: payload.channel || "web",
      },
    });
  },

  async inviteAdmin(email: string, reason = "", stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>("/admin/administradores/convidar", {
      method: "POST",
      headers: withStepUpHeader(stepUpToken),
      body: { email, motivo: reason },
    });
  },

  async updateUserPlan(
    id: Identifier,
    payload: AdminUpdatePlanPayload = {},
    stepUpToken = ""
  ) {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/plano`, {
      method: "PUT",
      headers: withStepUpHeader(stepUpToken),
      body: {
        nivel: payload.level,
        ciclo: payload.cycle,
        status: payload.status,
        motivo: payload.reason,
      },
    });
  },

  async updateInvoiceStatus(
    id: Identifier,
    payload: AdminUpdateInvoiceStatusPayload = {},
    stepUpToken = ""
  ) {
    return apiClient.request<AdminActionResponseDto>(`/admin/faturas/${id}/status`, {
      method: "PUT",
      headers: withStepUpHeader(stepUpToken),
      body: {
        status: payload.status,
        motivo: payload.reason,
      },
    });
  },

  async listAudit(filters: Partial<AdminAuditFilters> = {}) {
    const query = toQueryString([
      ["pagina", filters.page || 1],
      ["limite", filters.limit || 25],
      ["acao", filters.action || ""],
      ["status", filters.status || ""],
      ["admin_id", filters.adminId || ""],
      ["alvo_id", filters.targetId || ""],
      ["de", filters.startDate || ""],
      ["ate", filters.endDate || ""],
    ]);
    return apiClient.request<AdminAuditListResponseDto>(`/admin/auditoria${query}`, { method: "GET" });
  },

  async exportAuditCsv(filters: Partial<AdminAuditFilters> = {}) {
    const query = toQueryString([
      ["acao", filters.action || ""],
      ["status", filters.status || ""],
      ["admin_id", filters.adminId || ""],
      ["alvo_id", filters.targetId || ""],
      ["de", filters.startDate || ""],
      ["ate", filters.endDate || ""],
    ]);
    return apiClient.download(`/admin/auditoria/exportar${query}`, "auditoria_admin.csv");
  },

  async maintenancePreflight(id: Identifier, payload: AdminMaintenanceScopeDto = {}) {
    return apiClient.request<AdminMaintenancePreflightDto>(`/admin/usuarios/${id}/manutencao/preflight`, {
      method: "POST",
      body: toMaintenanceBody(payload),
    });
  },

  async markAllNotificationsRead(id: Identifier, payload: AdminMaintenancePayload, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(
      `/admin/usuarios/${id}/manutencao/notificacoes/marcar-lidas`,
      { method: "PUT", headers: withStepUpHeader(stepUpToken), body: toMaintenanceBody(payload) }
    );
  },

  async deleteReadNotifications(id: Identifier, payload: AdminMaintenancePayload, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/manutencao/notificacoes/lidas`, {
      method: "DELETE",
      headers: withStepUpHeader(stepUpToken),
      body: toMaintenanceBody(payload),
    });
  },

  async deleteLoginHistory(id: Identifier, payload: AdminMaintenancePayload, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/manutencao/logins`, {
      method: "DELETE",
      headers: withStepUpHeader(stepUpToken),
      body: toMaintenanceBody(payload),
    });
  },

  async deleteRevokedSessions(id: Identifier, payload: AdminMaintenancePayload, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/manutencao/sessoes-revogadas`, {
      method: "DELETE",
      headers: withStepUpHeader(stepUpToken),
      body: toMaintenanceBody(payload),
    });
  },

  async cleanUserData(id: Identifier, payload: AdminMaintenancePayload, stepUpToken = "") {
    return apiClient.request<AdminActionResponseDto>(`/admin/usuarios/${id}/manutencao/limpeza-dados`, {
      method: "POST",
      headers: withStepUpHeader(stepUpToken),
      body: toMaintenanceBody(payload),
    });
  },
};
