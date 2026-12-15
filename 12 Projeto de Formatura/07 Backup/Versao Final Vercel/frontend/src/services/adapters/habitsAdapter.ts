import {
  firstDefined,
  toArray,
  toBoolean,
  toStringValue,
} from "@/lib/transformers/serviceTransformers";
import type { HabitDto, HabitUpsertRequestDto } from "@/types/api";
import type { HabitModel } from "@/types/models";

export type HabitInput = {
  title?: string;
  titulo?: string;
  time?: string;
  horario?: string | null;
  active?: boolean;
  ativo?: boolean;
};

export function normalizeHabit(item: HabitDto = {}): HabitModel {
  return {
    id: toStringValue(firstDefined(item.id, item._id, "")),
    title: toStringValue(firstDefined(item.title, item.titulo)),
    time: toStringValue(firstDefined(item.time, item.horario)),
    active: toBoolean(firstDefined(item.active, item.ativo), true),
    raw: item,
  };
}

export function normalizeHabits(items: unknown): HabitModel[] {
  return toArray<HabitDto>(items).map(normalizeHabit);
}

export function buildHabitPayload(input: HabitInput = {}): HabitUpsertRequestDto {
  const title = toStringValue(firstDefined(input.title, input.titulo)).trim();
  const time = toStringValue(firstDefined(input.time, input.horario)).trim();
  const active = toBoolean(firstDefined(input.active, input.ativo), true);

  return {
    titulo: title,
    horario: time || null,
    ativo: active,
  };
}
