import { mealsEndpoints } from "@/services/endpoints/dashboard/meals";
import { createCrudService } from "@/services/api/createCrudService";
import {
  buildMealPayload,
  normalizeMeal,
  normalizeMeals,
  type MealInput,
} from "@/services/adapters/mealsAdapter";
import type { MealDto, MealUpsertRequestDto } from "@/types/api";
export type { MealInput };
export { buildMealPayload, normalizeMeal, normalizeMeals };

export const mealsService = createCrudService<MealDto, MealUpsertRequestDto, string>(mealsEndpoints);
