import { apiClient } from "@/services/api/client";
import type { AgendaDto, AgendaUpsertRequestDto } from "@/types/api";

export const agendaEndpoints = {
  async list() {
    return apiClient.request<AgendaDto[]>("/agenda", { method: "GET" });
  },

  async create(payload: AgendaUpsertRequestDto) {
    return apiClient.request<AgendaDto>("/agenda", {
      method: "POST",
      body: payload,
    });
  },

  async update(id: string, payload: AgendaUpsertRequestDto) {
    return apiClient.request<AgendaDto>(`/agenda/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  async remove(id: string) {
    return apiClient.request<{ success?: boolean }>(`/agenda/${id}`, {
      method: "DELETE",
    });
  },

  async bulkRemove(ids: string[] = []) {
    await Promise.all(ids.map((id) => agendaEndpoints.remove(id)));
    return { success: true };
  },
};
