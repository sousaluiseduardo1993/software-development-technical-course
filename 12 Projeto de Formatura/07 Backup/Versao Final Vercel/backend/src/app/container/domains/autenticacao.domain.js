import { criarAutenticacaoRepositorio } from "#features/autenticacao/repositories/autenticacao.repository.js";
import { criarAutenticacaoService } from "#features/autenticacao/services/autenticacao.service.js";
import { criarAutenticacaoController } from "#features/autenticacao/controllers/autenticacao.controller.js";

export function registrarAutenticacaoDomain({ pool, contaRepositorio }) {
  const autenticacaoRepositorio = criarAutenticacaoRepositorio({ pool });
  const autenticacaoService = criarAutenticacaoService({ autenticacaoRepositorio, contaRepositorio });
  const autenticacaoController = criarAutenticacaoController({ autenticacaoService });

  return {
    autenticacaoRepositorio,
    autenticacaoService,
    autenticacaoController,
  };
}
