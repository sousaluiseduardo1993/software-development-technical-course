import { apiClient } from "@/services/api/client";
import type {
  Identifier,
  NotificationDto,
  NotificationsQueryParams,
  NotificationSummaryDto,
} from "@/types/api";

function buildQuery(params: NotificationsQueryParams = {}): string {
  const url = new URLSearchParams();
  if (params.status) url.set("status", params.status);
  if (params.categoria) url.set("categoria", params.categoria);
  if (params.tipo) url.set("tipo", params.tipo);
  if (params.pagina) url.set("pagina", String(params.pagina));
  if (params.limite) url.set("limite", String(params.limite));

  const query = url.toString();
  return query ? `?${query}` : "";
}

export const notificationsEndpoints = {
  async list(params: NotificationsQueryParams = {}) {
    return apiClient.request<NotificationDto[]>(`/notificacoes${buildQuery(params)}`, { method: "GET" });
  },

  async getSummary(params: NotificationsQueryParams = {}) {
    return apiClient.request<NotificationSummaryDto>(`/notificacoes/resumo${buildQuery(params)}`, { method: "GET" });
  },

  async markAsRead(id: Identifier) {
    return apiClient.request<NotificationDto>(`/notificacoes/${id}/lida`, { method: "PUT" });
  },

  async markAllRead() {
    return apiClient.request<{ success?: boolean }>("/notificacoes/lidas", { method: "PUT" });
  },

  async clearRead() {
    return apiClient.request<{ success?: boolean }>("/notificacoes/lidas", { method: "DELETE" });
  },
};
