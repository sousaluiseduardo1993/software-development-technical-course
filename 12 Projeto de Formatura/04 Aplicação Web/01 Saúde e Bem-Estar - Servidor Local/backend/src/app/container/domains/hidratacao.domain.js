import { criarHidratacaoRepositorio } from "#features/hidratacao/repositories/hidratacao.repository.js";
import { criarHidratacaoService } from "#features/hidratacao/services/hidratacao.service.js";
import { criarHidratacaoController } from "#features/hidratacao/controllers/hidratacao.controller.js";

export function registrarHidratacaoDomain({ pool, notificacoesPublisher }) {
  const hidratacaoRepositorio = criarHidratacaoRepositorio({ pool });
  const hidratacaoService = criarHidratacaoService({
    hidratacaoRepositorio,
    notificacoesPublisher,
  });
  const hidratacaoController = criarHidratacaoController({ hidratacaoService });

  return {
    hidratacaoRepositorio,
    hidratacaoService,
    hidratacaoController,
  };
}
