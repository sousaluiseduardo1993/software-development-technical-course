import { criarNotificacoesRepositorio } from "#features/notificacoes/repositories/notificacoes.repository.js";
import { criarNotificacoesPublisher } from "#features/notificacoes/publishers/notificacoes.publisher.js";
import { criarNotificacoesService } from "#features/notificacoes/services/notificacoes.service.js";
import { criarNotificacoesController } from "#features/notificacoes/controllers/notificacoes.controller.js";

export function registrarNotificacoesDomain({ pool, logger }) {
  const notificacoesRepositorio = criarNotificacoesRepositorio({ pool });
  const notificacoesPublisher = criarNotificacoesPublisher({ notificacoesRepositorio, logger });
  const notificacoesService = criarNotificacoesService({ notificacoesRepositorio });
  const notificacoesController = criarNotificacoesController({ notificacoesService });

  return {
    notificacoesRepositorio,
    notificacoesPublisher,
    notificacoesService,
    notificacoesController,
  };
}
