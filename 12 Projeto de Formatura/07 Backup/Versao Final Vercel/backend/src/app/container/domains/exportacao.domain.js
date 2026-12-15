import { criarExportacaoRepositorio } from "#features/exportacao/repositories/exportacao.repository.js";
import { criarExportacaoService } from "#features/exportacao/services/exportacao.service.js";
import { criarExportacaoController } from "#features/exportacao/controllers/exportacao.controller.js";

export function registrarExportacaoDomain({ pool, notificacoesPublisher }) {
  const exportacaoRepositorio = criarExportacaoRepositorio({ pool });
  const exportacaoService = criarExportacaoService({
    exportacaoRepositorio,
    notificacoesPublisher,
  });
  const exportacaoController = criarExportacaoController({ exportacaoService });

  return {
    exportacaoRepositorio,
    exportacaoService,
    exportacaoController,
  };
}
