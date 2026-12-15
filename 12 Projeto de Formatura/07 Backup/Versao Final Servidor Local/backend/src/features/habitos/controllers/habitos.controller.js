import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";

export function criarHabitosController({ habitosService }) {
  return {
    listar: asyncHandler(async (req, res) => {
      const dados = await habitosService.listar(req.usuario.id, req.query || {});
      res.set("X-Total-Count", String(dados.total));
      return respostaSucesso(res, dados.itens, { total: dados.total });
    }),

    criar: asyncHandler(async (req, res) => {
      const dados = await habitosService.criar(req.usuario.id, req.body || {});
      return respostaSucesso(res, dados, null, 201);
    }),

    atualizar: asyncHandler(async (req, res) => {
      const dados = await habitosService.atualizar(req.usuario.id, Number(req.params.id), req.body || {});
      return respostaSucesso(res, dados);
    }),

    remover: asyncHandler(async (req, res) => {
      const dados = await habitosService.remover(req.usuario.id, Number(req.params.id));
      return respostaSucesso(res, dados);
    }),
  };
}
