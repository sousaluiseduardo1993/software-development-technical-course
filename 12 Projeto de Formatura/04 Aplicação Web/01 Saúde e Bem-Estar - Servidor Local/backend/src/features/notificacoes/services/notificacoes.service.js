import { AppError } from "#shared/errors/app-error.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { mapearNotificacao } from "#features/notificacoes/models/notificacoes.model.js";
import { validarFiltrosNotificacoes, validarIdNotificacao } from "#features/notificacoes/validators/notificacoes.validators.js";

export function criarNotificacoesService({ notificacoesRepositorio }) {
  return {
    async listar(usuarioId, query) {
      const paginacao = paginacaoDaQuery(query || {});
      const filtros = validarFiltrosNotificacoes(query || {});
      const [total, rows] = await Promise.all([
        notificacoesRepositorio.contar(usuarioId, filtros),
        notificacoesRepositorio.listar(usuarioId, paginacao, filtros),
      ]);
      return { total, itens: rows.map(mapearNotificacao) };
    },

    async resumo(usuarioId, query) {
      const filtros = validarFiltrosNotificacoes(query || {});
      const [total, naoLidas] = await Promise.all([
        notificacoesRepositorio.contar(usuarioId, { ...filtros, status: "all" }),
        notificacoesRepositorio.contarNaoLidas(usuarioId, filtros),
      ]);

      return {
        total,
        nao_lidas: naoLidas,
      };
    },

    async marcarComoLida(usuarioId, id) {
      const idValidado = validarIdNotificacao(id);

      const afetadas = await notificacoesRepositorio.marcarComoLida(usuarioId, idValidado);
      if (!afetadas) throw new AppError("Notificacao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");

      const row = await notificacoesRepositorio.buscarPorId(usuarioId, idValidado);
      return mapearNotificacao(row);
    },

    async marcarTodasComoLidas(usuarioId) {
      const atualizadas = await notificacoesRepositorio.marcarTodasComoLidas(usuarioId);
      return { atualizadas };
    },

    async limparLidas(usuarioId) {
      const removidas = await notificacoesRepositorio.limparLidas(usuarioId);
      return { removidas };
    },
  };
}
