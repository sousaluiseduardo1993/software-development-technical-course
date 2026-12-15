import { AppError } from "#shared/errors/app-error.js";
import { parseISODateTime, parseNonNegativeNumber } from "#shared/parsing/parse.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { validarPayloadRefeicao } from "#features/refeicoes/validators/refeicoes.validators.js";
import { mapearRefeicao } from "#features/refeicoes/models/refeicoes.model.js";

function montarPayloadNotificacao(refeicao = {}, action = "create") {
  const titulo = String(refeicao.titulo || "Refeicao").trim() || "Refeicao";
  const tipo = String(refeicao.tipo_refeicao || "").trim();
  const calorias = Number(refeicao.calorias || 0);
  const actionLabel = action === "update" ? "atualizada" : action === "remove" ? "removida" : "criada";

  const mensagemParts = [`Refeicao "${titulo}" ${actionLabel}.`];
  if (tipo && action !== "remove") mensagemParts.push(`Tipo: ${tipo}.`);
  if (calorias > 0 && action !== "remove") mensagemParts.push(`Calorias: ${calorias}.`);

  return {
    categoria: "refeicoes",
    tipo: `refeicoes.${action}`,
    titulo: action === "remove" ? `Refeicao removida: ${titulo}` : `Refeicao ${actionLabel}: ${titulo}`,
    mensagem: mensagemParts.join(" "),
    origemModulo: "refeicoes",
    origemId: refeicao.id,
    chaveDedupe: `refeicoes:${action}:${refeicao.id}`,
  };
}

export function criarRefeicoesService({ refeicoesRepositorio, notificacoesPublisher }) {
  return {
    async listar(usuarioId, query) {
      const paginacao = paginacaoDaQuery(query || {});
      const [total, rows] = await Promise.all([
        refeicoesRepositorio.contar(usuarioId),
        refeicoesRepositorio.listar(usuarioId, paginacao),
      ]);

      return { total, itens: rows.map(mapearRefeicao) };
    },

    async criar(usuarioId, payload) {
      const entrada = validarPayloadRefeicao(payload || {});
      const id = await refeicoesRepositorio.criar(usuarioId, entrada);
      const criado = await refeicoesRepositorio.buscarPorId(usuarioId, id);
      const refeicao = mapearRefeicao(criado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(refeicao, "create"),
      });

      return refeicao;
    },

    async atualizar(usuarioId, id, payload) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await refeicoesRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Refeicao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");

      const tituloAtual = payload?.titulo != null ? payload.titulo : atual.titulo;
      const tipoAtual = payload?.tipo_refeicao != null ? payload.tipo_refeicao : atual.tipo_refeicao;
      const dataHoraAtual = payload?.data_hora != null ? payload.data_hora : atual.data_hora;
      const descricaoAtual = payload?.descricao != null ? payload.descricao : atual.descricao;
      const observacaoAtual = payload?.observacao != null ? payload.observacao : atual.observacao;

      const entrada = {
        titulo: String(tituloAtual || "").trim(),
        tipo_refeicao: String(tipoAtual || "").trim() || null,
        calorias:
          payload?.calorias == null
            ? parseNonNegativeNumber(atual.calorias, { field: "calorias", defaultValue: 0 })
            : parseNonNegativeNumber(payload.calorias, { field: "calorias", defaultValue: 0 }),
        data_hora: parseISODateTime(dataHoraAtual, { field: "data_hora", allowNull: true }),
        descricao: String(descricaoAtual || "").trim() || null,
        observacao: String(observacaoAtual || "").trim() || null,
      };

      if (!entrada.titulo) throw new AppError("Titulo da refeicao e obrigatorio.", 400, "VALIDACAO_DADOS");

      await refeicoesRepositorio.atualizar(usuarioId, id, entrada);
      const atualizado = await refeicoesRepositorio.buscarPorId(usuarioId, id);
      const refeicao = mapearRefeicao(atualizado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(refeicao, "update"),
      });

      return refeicao;
    },

    async remover(usuarioId, id) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await refeicoesRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Refeicao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");

      const refeicao = mapearRefeicao(atual);
      const removidos = await refeicoesRepositorio.remover(usuarioId, id);
      if (!removidos) throw new AppError("Refeicao nao encontrada.", 404, "RECURSO_NAO_ENCONTRADO");

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(refeicao, "remove"),
      });

      return { removido: true };
    },
  };
}
