import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";

export function criarHidratacaoController({ hidratacaoService }) {
  return {
    buscarHoje: asyncHandler(async (req, res) => {
      const dados = await hidratacaoService.buscarHoje(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    adicionarConsumo: asyncHandler(async (req, res) => {
      const dados = await hidratacaoService.adicionarConsumo(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados, null, 201);
    }),

    atualizarMeta: asyncHandler(async (req, res) => {
      const dados = await hidratacaoService.atualizarMeta(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados);
    }),

    remover: asyncHandler(async (req, res) => {
      const dados = await hidratacaoService.remover(req.usuario.id, Number(req.params.id));
      return respostaSucesso(res, dados);
    }),
  };
}
