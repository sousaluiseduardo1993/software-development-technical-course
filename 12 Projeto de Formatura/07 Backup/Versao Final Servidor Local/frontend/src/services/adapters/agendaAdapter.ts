import { firstDefined, toArray, toStringValue } from "@/lib/transformers/serviceTransformers";
import type { AgendaDto, AgendaUpsertRequestDto } from "@/types/api";
import type { AgendaModel } from "@/types/models";

export type AgendaInput = {
  title?: string;
  titulo?: string;
  description?: string;
  descricao?: string;
  date?: string;
  data_evento?: string;
  time?: string;
  hora_evento?: string;
};

export function normalizeAgendaItem(item: AgendaDto = {}): AgendaModel {
  return {
    id: toStringValue(firstDefined(item.id, item._id, "")),
    title: toStringValue(firstDefined(item.title, item.titulo)),
    description: toStringValue(firstDefined(item.description, item.descricao)),
    date: toStringValue(firstDefined(item.date, item.data_evento)),
    time: toStringValue(firstDefined(item.time, item.hora_evento)),
    raw: item,
  };
}

export function normalizeAgenda(items: unknown): AgendaModel[] {
  return toArray<AgendaDto>(items).map(normalizeAgendaItem);
}

export function buildAgendaPayload(input: AgendaInput = {}): AgendaUpsertRequestDto {
  const title = toStringValue(firstDefined(input.title, input.titulo)).trim();
  const description = toStringValue(firstDefined(input.description, input.descricao)).trim();
  const date = toStringValue(firstDefined(input.date, input.data_evento)).trim();
  const time = toStringValue(firstDefined(input.time, input.hora_evento)).trim();

  return {
    titulo: title,
    descricao: description,
    data_evento: date,
    hora_evento: time,
  };
}
