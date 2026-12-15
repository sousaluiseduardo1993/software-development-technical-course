import { habitsEndpoints } from "@/services/endpoints/dashboard/habits";
import { createCrudService } from "@/services/api/createCrudService";
import {
  buildHabitPayload,
  normalizeHabit,
  normalizeHabits,
  type HabitInput,
} from "@/services/adapters/habitsAdapter";
import type { HabitDto, HabitUpsertRequestDto } from "@/types/api";
import type { Identifier } from "@/types/global";
export type { HabitInput };
export { buildHabitPayload, normalizeHabit, normalizeHabits };

export const habitsService = createCrudService<HabitDto, HabitUpsertRequestDto, Identifier>(
  habitsEndpoints
);
