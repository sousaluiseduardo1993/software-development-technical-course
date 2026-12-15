import { firstDefined, toNumber, toStringValue } from "@/lib/transformers/serviceTransformers";
import type { HydrationAmountRequestDto, HydrationDto, HydrationGoalRequestDto } from "@/types/api";
import type { HydrationModel } from "@/types/models";

export function normalizeHydration(data: HydrationDto = {}): HydrationModel {
  return {
    goalMl: toNumber(firstDefined(data.goalMl, data.meta_diaria_ml), 2000),
    consumedMl: Math.max(0, toNumber(firstDefined(data.consumedMl, data.consumido_ml), 0)),
    date: toStringValue(firstDefined(data.date, data.data)),
    raw: data,
  };
}

export function buildHydrationGoalPayload(goalMl: number): HydrationGoalRequestDto {
  const normalizedGoal = Math.max(500, toNumber(goalMl, 2000));
  return {
    meta_diaria_ml: normalizedGoal,
  };
}

export function buildHydrationAmountPayload(amountMl: number): HydrationAmountRequestDto {
  const parsedAmount = toNumber(amountMl, 0);
  if (!parsedAmount) {
    throw new Error("A quantidade de agua deve ser diferente de zero.");
  }

  const normalizedAmount = parsedAmount > 0 ? Math.max(1, parsedAmount) : Math.min(-1, parsedAmount);
  return {
    quantidade_ml: normalizedAmount,
  };
}
