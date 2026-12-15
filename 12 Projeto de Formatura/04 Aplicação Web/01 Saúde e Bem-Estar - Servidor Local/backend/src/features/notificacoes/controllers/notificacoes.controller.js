import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";

export function criarNotificacoesController({ notificacoesService }) {
  return {
    listar: asyncHandler(async (req, res) => {
      const dados = await notificacoesService.listar(req.usuario.id, req.query || {});
      res.set("X-Total-Count", String(dados.total));
      return respostaSucesso(res, dados.itens, { total: dados.total });
    }),

    resumo: asyncHandler(async (req, res) => {
      const dados = await notificacoesService.resumo(req.usuario.id, req.query || {});
      return respostaSucesso(res, dados);
    }),

    marcarComoLida: asyncHandler(async (req, res) => {
      const dados = await notificacoesService.marcarComoLida(req.usuario.id, Number(req.params.id));
      return respostaSucesso(res, dados);
    }),

    marcarTodasComoLidas: asyncHandler(async (req, res) => {
      const dados = await notificacoesService.marcarTodasComoLidas(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    limparLidas: asyncHandler(async (req, res) => {
      const dados = await notificacoesService.limparLidas(req.usuario.id);
      return respostaSucesso(res, dados);
    }),
  };
}
