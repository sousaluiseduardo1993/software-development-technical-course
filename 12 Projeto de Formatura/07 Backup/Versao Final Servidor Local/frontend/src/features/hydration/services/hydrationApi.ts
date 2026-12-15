import { hydrationEndpoints } from "@/services/endpoints/dashboard/hydration";
import {
  buildHydrationAmountPayload,
  buildHydrationGoalPayload,
  normalizeHydration,
} from "@/services/adapters/hydrationAdapter";

export { buildHydrationAmountPayload, buildHydrationGoalPayload, normalizeHydration };

export const hydrationApi = {
  async getToday() {
    return hydrationEndpoints.getToday();
  },

  async addWater(amountMl: number) {
    return hydrationEndpoints.addWater(buildHydrationAmountPayload(amountMl));
  },

  async updateGoal(goalMl: number) {
    return hydrationEndpoints.updateGoal(buildHydrationGoalPayload(goalMl));
  },
};
