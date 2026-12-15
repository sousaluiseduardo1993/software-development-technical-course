import { apiClient } from "@/services/api/client";
import type { HydrationAmountRequestDto, HydrationDto, HydrationGoalRequestDto } from "@/types/api";

export const hydrationEndpoints = {
  async getToday() {
    return apiClient.request<HydrationDto>("/hidratacao", { method: "GET" });
  },

  async addWater(payload: HydrationAmountRequestDto) {
    return apiClient.request<HydrationDto>("/hidratacao", {
      method: "POST",
      body: payload,
    });
  },

  async updateGoal(payload: HydrationGoalRequestDto) {
    return apiClient.request<HydrationDto>("/hidratacao/meta", {
      method: "PUT",
      body: payload,
    });
  },
};
