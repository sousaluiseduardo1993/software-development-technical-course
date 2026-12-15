import { agendaEndpoints } from "@/services/endpoints/dashboard/agenda";
import { createCrudService } from "@/services/api/createCrudService";
import {
  buildAgendaPayload,
  normalizeAgenda,
  normalizeAgendaItem,
  type AgendaInput,
} from "@/services/adapters/agendaAdapter";
import type { AgendaDto, AgendaUpsertRequestDto } from "@/types/api";
export type { AgendaInput };
export { buildAgendaPayload, normalizeAgenda, normalizeAgendaItem };

export const agendaService = createCrudService<AgendaDto, AgendaUpsertRequestDto, string>(
  agendaEndpoints
);
