import { apiClient } from "@/services/api/client";
import type {
  AccountActionResponseDto,
  AccountDto,
  AccountEmailUpdateResponseDto,
  AccountNotificationsDto,
  AccountNotificationPrefsPayloadDto,
  AccountPlanMutationResponseDto,
  AccountProfileDto,
  AccountProfilePayloadDto,
  AccountPasswordInputDto,
  AccountSessionsResponseDto,
  Identifier,
} from "@/types/api";

export const accountEndpoints = {
  async get() {
    return apiClient.request<AccountDto>("/conta", { method: "GET" });
  },

  async updateProfile(payload: AccountProfilePayloadDto) {
    return apiClient.request<AccountProfileDto>("/conta/perfil", { method: "PUT", body: payload });
  },

  async updateEmail(email: string) {
    return apiClient.request<AccountEmailUpdateResponseDto>("/conta/email", {
      method: "PUT",
      body: { email },
    });
  },

  async updatePassword(payload: AccountPasswordInputDto) {
    return apiClient.request<AccountActionResponseDto>("/conta/seguranca/senha", {
      method: "POST",
      body: {
        senha_atual: payload.current,
        nova_senha: payload.next,
      },
    });
  },

  async clearLoginHistory() {
    return apiClient.request<AccountActionResponseDto>("/conta/seguranca/logins", {
      method: "DELETE",
    });
  },

  async listSessions() {
    return apiClient.request<AccountSessionsResponseDto>("/conta/sessoes", { method: "GET" });
  },

  async closeSession(id: Identifier) {
    return apiClient.request<AccountActionResponseDto>(`/conta/sessoes/${id}`, { method: "DELETE" });
  },

  async closeAllSessions() {
    return apiClient.request<AccountActionResponseDto>("/conta/sessoes", { method: "DELETE" });
  },

  async clearInvoiceHistory() {
    return apiClient.request<AccountActionResponseDto>("/conta/faturas", { method: "DELETE" });
  },

  async downloadInvoice(id: Identifier) {
    return apiClient.download(`/conta/faturas/${id}/pdf`, `fatura_${id}.pdf`);
  },

  async updateNotificationPrefs(payload: AccountNotificationPrefsPayloadDto) {
    return apiClient.request<AccountNotificationsDto>("/conta/notificacoes", {
      method: "PUT",
      body: payload,
    });
  },

  async upgrade() {
    return apiClient.request<AccountPlanMutationResponseDto>("/conta/plano/upgrade", { method: "POST" });
  },

  async cancelPlan() {
    return apiClient.request<AccountPlanMutationResponseDto>("/conta/plano/cancelar", { method: "POST" });
  },

  async deleteAccount(password: string) {
    return apiClient.request<AccountActionResponseDto>("/conta", {
      method: "DELETE",
      body: { senha: password },
    });
  },

  async exportCsv() {
    return apiClient.download("/exportacao/csv", "relatorio_saude_bem_estar.csv");
  },

  async exportPdf() {
    return apiClient.download("/exportacao/pdf", "relatorio_saude_bem_estar.pdf");
  },
};
