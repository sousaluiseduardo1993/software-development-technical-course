import { criarTreinosRepositorio } from "#features/treinos/repositories/treinos.repository.js";
import { criarTreinosService } from "#features/treinos/services/treinos.service.js";
import { criarTreinosController } from "#features/treinos/controllers/treinos.controller.js";

export function registrarTreinosDomain({ pool, notificacoesPublisher }) {
  const treinosRepositorio = criarTreinosRepositorio({ pool });
  const treinosService = criarTreinosService({
    treinosRepositorio,
    notificacoesPublisher,
  });
  const treinosController = criarTreinosController({ treinosService });

  return {
    treinosRepositorio,
    treinosService,
    treinosController,
  };
}
