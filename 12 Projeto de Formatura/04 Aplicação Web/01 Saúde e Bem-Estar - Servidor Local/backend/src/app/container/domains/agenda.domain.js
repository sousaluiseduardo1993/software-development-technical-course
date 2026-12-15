import { criarAgendaRepositorio } from "#features/agenda/repositories/agenda.repository.js";
import { criarAgendaService } from "#features/agenda/services/agenda.service.js";
import { criarAgendaController } from "#features/agenda/controllers/agenda.controller.js";

export function registrarAgendaDomain({ pool, notificacoesPublisher }) {
  const agendaRepositorio = criarAgendaRepositorio({ pool });
  const agendaService = criarAgendaService({
    agendaRepositorio,
    notificacoesPublisher,
  });
  const agendaController = criarAgendaController({ agendaService });

  return {
    agendaRepositorio,
    agendaService,
    agendaController,
  };
}
