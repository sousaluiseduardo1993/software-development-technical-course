import { criarContaRepositorio } from "#features/conta/repositories/conta.repository.js";
import { criarContaService } from "#features/conta/services/conta.service.js";
import { criarContaController } from "#features/conta/controllers/conta.controller.js";

export function registrarContaDomain({
  pool,
  autenticacaoRepositorio,
  notificacoesPublisher,
  contaRepositorio: contaRepositorioExterno = null,
}) {
  const contaRepositorio = contaRepositorioExterno || criarContaRepositorio({ pool });
  const contaService = criarContaService({
    contaRepositorio,
    autenticacaoRepositorio,
    notificacoesPublisher,
  });
  const contaController = criarContaController({ contaService });

  return {
    contaRepositorio,
    contaService,
    contaController,
  };
}
