import { apiClient } from "@/services/api/client";
import type { WorkoutDto, WorkoutUpsertRequestDto } from "@/types/api";

export const workoutsEndpoints = {
  async list() {
    return apiClient.request<WorkoutDto[]>("/treinos", { method: "GET" });
  },

  async create(payload: WorkoutUpsertRequestDto) {
    return apiClient.request<WorkoutDto>("/treinos", {
      method: "POST",
      body: payload,
    });
  },

  async update(id: string, payload: WorkoutUpsertRequestDto) {
    return apiClient.request<WorkoutDto>(`/treinos/${id}`, {
      method: "PUT",
      body: payload,
    });
  },

  async remove(id: string) {
    return apiClient.request<{ success?: boolean }>(`/treinos/${id}`, {
      method: "DELETE",
    });
  },

  async bulkRemove(ids: string[] = []) {
    await Promise.all(ids.map((id) => workoutsEndpoints.remove(id)));
    return { success: true };
  },
};
