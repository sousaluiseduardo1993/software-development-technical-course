import { workoutsEndpoints } from "@/services/endpoints/dashboard/workouts";
import { createCrudService } from "@/services/api/createCrudService";
import {
  buildWorkoutPayload,
  normalizeWorkout,
  normalizeWorkouts,
  type WorkoutInput,
} from "@/services/adapters/workoutsAdapter";
import type { WorkoutDto, WorkoutUpsertRequestDto } from "@/types/api";
export type { WorkoutInput };
export { buildWorkoutPayload, normalizeWorkout, normalizeWorkouts };

export const workoutsService = createCrudService<WorkoutDto, WorkoutUpsertRequestDto, string>(
  workoutsEndpoints
);
