import {
  firstDefined,
  toArray,
  toNumber,
  toStringValue,
} from "@/lib/transformers/serviceTransformers";
import type { MealDto, MealUpsertRequestDto } from "@/types/api";
import type { MealModel } from "@/types/models";

export type MealInput = {
  title?: string;
  titulo?: string;
  type?: string;
  tipo_refeicao?: string;
  calories?: number;
  calorias?: number;
  dateTime?: string;
  data_hora?: string | null;
  description?: string;
  descricao?: string;
  notes?: string;
  observacao?: string;
};

export function normalizeMeal(item: MealDto = {}): MealModel {
  return {
    id: toStringValue(firstDefined(item.id, item._id, "")),
    title: toStringValue(firstDefined(item.title, item.titulo)),
    type: toStringValue(firstDefined(item.type, item.tipo_refeicao)),
    calories: toNumber(firstDefined(item.calories, item.calorias), 0),
    dateTime: toStringValue(firstDefined(item.dateTime, item.data_hora)),
    description: toStringValue(firstDefined(item.description, item.descricao)),
    notes: toStringValue(firstDefined(item.notes, item.observacao)),
    raw: item,
  };
}

export function normalizeMeals(items: unknown): MealModel[] {
  return toArray<MealDto>(items).map(normalizeMeal);
}

export function buildMealPayload(input: MealInput = {}): MealUpsertRequestDto {
  const title = toStringValue(firstDefined(input.title, input.titulo)).trim();
  const type = toStringValue(firstDefined(input.type, input.tipo_refeicao)).trim();
  const calories = toNumber(firstDefined(input.calories, input.calorias), 0);
  const dateTime = toStringValue(firstDefined(input.dateTime, input.data_hora)).trim();
  const description = toStringValue(firstDefined(input.description, input.descricao)).trim();
  const notes = toStringValue(firstDefined(input.notes, input.observacao)).trim();

  return {
    titulo: title,
    tipo_refeicao: type,
    calorias: calories,
    data_hora: dateTime || null,
    descricao: description,
    observacao: notes,
  };
}
