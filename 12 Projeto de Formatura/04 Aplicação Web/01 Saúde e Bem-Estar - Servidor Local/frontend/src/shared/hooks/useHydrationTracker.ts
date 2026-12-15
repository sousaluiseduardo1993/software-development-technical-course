import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hydrationEndpoints } from "@/services/endpoints/dashboard/hydration";
import {
  buildHydrationAmountPayload,
  buildHydrationGoalPayload,
  normalizeHydration,
} from "@/services/adapters/hydrationAdapter";
import { queryKeys } from "@/services/api/queryKeys";

function resolveErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function useHydrationTracker() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");

  const query = useQuery({
    queryKey: queryKeys.hydrationToday,
    queryFn: hydrationEndpoints.getToday,
  });

  const addWaterMutation = useMutation({
    mutationFn: (amountMl: number) =>
      hydrationEndpoints.addWater(buildHydrationAmountPayload(amountMl)),
    onSuccess: async (data: unknown) => {
      queryClient.setQueryData(queryKeys.hydrationToday, data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
      ]);
    },
    onError: (error: unknown) =>
      setActionError(resolveErrorMessage(error, "Falha ao registrar consumo de agua.")),
  });

  const updateGoalMutation = useMutation({
    mutationFn: (goalMl: number) =>
      hydrationEndpoints.updateGoal(buildHydrationGoalPayload(goalMl)),
    onSuccess: async (data: unknown) => {
      queryClient.setQueryData(queryKeys.hydrationToday, data);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
      ]);
    },
    onError: (error: unknown) =>
      setActionError(resolveErrorMessage(error, "Falha ao atualizar meta diaria.")),
  });

  async function addWater(amountMl: number) {
    setActionError("");
    return addWaterMutation.mutateAsync(amountMl);
  }

  async function removeWater(amountMl: number) {
    const parsedAmount = Number(amountMl || 0);
    const amount = Number.isFinite(parsedAmount) ? Math.max(1, Math.abs(parsedAmount)) : 1;
    return addWater(-amount);
  }

  async function updateGoal(goalMl: number) {
    setActionError("");
    return updateGoalMutation.mutateAsync(goalMl);
  }

  return {
    state: query.data ? normalizeHydration(query.data) : null,
    loading: query.isLoading,
    refreshing: addWaterMutation.isPending || updateGoalMutation.isPending,
    error: actionError || resolveErrorMessage(query.error, ""),
    load: () => query.refetch(),
    addWater,
    removeWater,
    updateGoal,
  };
}
