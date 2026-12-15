import {
  firstDefined,
  toArray,
  toNumber,
  toStringValue,
} from "@/lib/transformers/serviceTransformers";
import type { WorkoutDto, WorkoutUpsertRequestDto } from "@/types/api";
import type { WorkoutModel } from "@/types/models";

export type WorkoutInput = {
  type?: string;
  tipo?: string;
  muscleGroup?: string;
  grupo_muscular?: string;
  durationMin?: number;
  duracao_min?: number;
  dateTime?: string;
  data_hora?: string | null;
  notes?: string;
  observacao?: string;
};

export function normalizeWorkout(item: WorkoutDto = {}): WorkoutModel {
  return {
    id: toStringValue(firstDefined(item.id, item._id, "")),
    type: toStringValue(firstDefined(item.type, item.tipo)),
    muscleGroup: toStringValue(firstDefined(item.muscleGroup, item.grupo_muscular)),
    durationMin: toNumber(firstDefined(item.durationMin, item.duracao_min), 0),
    dateTime: toStringValue(firstDefined(item.dateTime, item.data_hora)),
    notes: toStringValue(firstDefined(item.notes, item.observacao)),
    raw: item,
  };
}

export function normalizeWorkouts(items: unknown): WorkoutModel[] {
  return toArray<WorkoutDto>(items).map(normalizeWorkout);
}

export function buildWorkoutPayload(input: WorkoutInput = {}): WorkoutUpsertRequestDto {
  const type = toStringValue(firstDefined(input.type, input.tipo)).trim();
  const muscleGroup = toStringValue(firstDefined(input.muscleGroup, input.grupo_muscular)).trim();
  const durationMin = toNumber(firstDefined(input.durationMin, input.duracao_min), 0);
  const dateTime = toStringValue(firstDefined(input.dateTime, input.data_hora)).trim();
  const notes = toStringValue(firstDefined(input.notes, input.observacao)).trim();

  return {
    tipo: type,
    grupo_muscular: muscleGroup,
    duracao_min: durationMin,
    data_hora: dateTime || null,
    observacao: notes,
  };
}
