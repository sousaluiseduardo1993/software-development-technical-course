import { criarRefeicoesRepositorio } from "#features/refeicoes/repositories/refeicoes.repository.js";
import { criarRefeicoesService } from "#features/refeicoes/services/refeicoes.service.js";
import { criarRefeicoesController } from "#features/refeicoes/controllers/refeicoes.controller.js";

export function registrarRefeicoesDomain({ pool, notificacoesPublisher }) {
  const refeicoesRepositorio = criarRefeicoesRepositorio({ pool });
  const refeicoesService = criarRefeicoesService({
    refeicoesRepositorio,
    notificacoesPublisher,
  });
  const refeicoesController = criarRefeicoesController({ refeicoesService });

  return {
    refeicoesRepositorio,
    refeicoesService,
    refeicoesController,
  };
}
