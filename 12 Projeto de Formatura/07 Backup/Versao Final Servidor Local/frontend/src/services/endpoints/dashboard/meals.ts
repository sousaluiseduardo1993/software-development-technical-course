import { apiClient } from "@/services/api/client";
import type { MealDto, MealUpsertRequestDto } from "@/types/api";

export const mealsEndpoints = {
  async list() {
    return apiClient.request<MealDto[]>("/refeicoes", { method: "GET" });
  },

  async create(payload: MealUpsertRequestDto) {
    return apiClient.request<MealDto>("/refeicoes", {
      method: "POST",
      body: payload,
    });
  },

  async update(id: string, payload: MealUpsertRequestDto) {
    return apiClient.request<MealDto>(`/refeicoes/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  async remove(id: string) {
    return apiClient.request<{ success?: boolean }>(`/refeicoes/${id}`, {
      method: "DELETE",
    });
  },

  async bulkRemove(ids: string[] = []) {
    await Promise.all(ids.map((id) => mealsEndpoints.remove(id)));
    return { success: true };
  },
};
