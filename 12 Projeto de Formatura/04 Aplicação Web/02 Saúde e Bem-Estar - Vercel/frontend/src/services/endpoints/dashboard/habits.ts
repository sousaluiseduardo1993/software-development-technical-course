import { apiClient } from "@/services/api/client";
import type { HabitDto, HabitUpsertRequestDto } from "@/types/api";
import type { Identifier } from "@/types/global";

export const habitsEndpoints = {
  async list() {
    return apiClient.request<HabitDto[]>("/habitos", { method: "GET" });
  },

  async create(payload: HabitUpsertRequestDto) {
    return apiClient.request<HabitDto>("/habitos", {
      method: "POST",
      body: payload,
    });
  },

  async update(id: Identifier, payload: HabitUpsertRequestDto) {
    return apiClient.request<HabitDto>(`/habitos/${String(id)}`, {
      method: "PUT",
      body: payload,
    });
  },

  async remove(id: Identifier) {
    return apiClient.request<{ success?: boolean }>(`/habitos/${String(id)}`, {
      method: "DELETE",
    });
  },

  async bulkRemove(ids: Identifier[] = []) {
    await Promise.all(ids.map((id) => habitsEndpoints.remove(id)));
    return { success: true };
  },
};
