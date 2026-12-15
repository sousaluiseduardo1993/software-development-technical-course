import { AppError } from "#shared/errors/app-error.js";
import { parseISODateTime, parseNonNegativeNumber } from "#shared/parsing/parse.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { validarPayloadTreino } from "#features/treinos/validators/treinos.validators.js";
import { mapearTreino } from "#features/treinos/models/treinos.model.js";

function montarPayloadNotificacao(treino = {}, action = "create") {
  const tipoTreino = String(treino.tipo || "Treino").trim() || "Treino";
  const grupo = String(treino.grupo_muscular || "").trim();
  const duracao = Number(treino.duracao_min || 0);
  const actionLabel = action === "update" ? "atualizado" : action === "remove" ? "removido" : "criado";

  const mensagemParts = [`Treino "${tipoTreino}" ${actionLabel}.`];
  if (grupo && action !== "remove") mensagemParts.push(`Grupo muscular: ${grupo}.`);
  if (duracao > 0 && action !== "remove") mensagemParts.push(`Duracao: ${duracao} min.`);

  return {
    categoria: "treinos",
    tipo: `treinos.${action}`,
    titulo: action === "remove" ? `Treino removido: ${tipoTreino}` : `Treino ${actionLabel}: ${tipoTreino}`,
    mensagem: mensagemParts.join(" "),
    origemModulo: "treinos",
    origemId: treino.id,
    chaveDedupe: `treinos:${action}:${treino.id}`,
  };
}

export function criarTreinosService({ treinosRepositorio, notificacoesPublisher }) {
  return {
    async listar(usuarioId, query) {
      const paginacao = paginacaoDaQuery(query || {});
      const [total, rows] = await Promise.all([
        treinosRepositorio.contar(usuarioId),
        treinosRepositorio.listar(usuarioId, paginacao),
      ]);
      return { total, itens: rows.map(mapearTreino) };
    },

    async criar(usuarioId, payload) {
      const entrada = validarPayloadTreino(payload || {});
      const id = await treinosRepositorio.criar(usuarioId, entrada);
      const criado = await treinosRepositorio.buscarPorId(usuarioId, id);
      const treino = mapearTreino(criado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(treino, "create"),
      });

      return treino;
    },

    async atualizar(usuarioId, id, payload) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await treinosRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Treino nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const tipoAtual = payload?.tipo != null ? payload.tipo : atual.tipo;
      const grupoAtual = payload?.grupo_muscular != null ? payload.grupo_muscular : atual.grupo_muscular;
      const dataHoraAtual = payload?.data_hora != null ? payload.data_hora : atual.data_hora;
      const observacaoAtual = payload?.observacao != null ? payload.observacao : atual.observacao;

      const entrada = {
        tipo: String(tipoAtual || "").trim(),
        grupo_muscular: String(grupoAtual || "").trim() || null,
        duracao_min:
          payload?.duracao_min == null
            ? parseNonNegativeNumber(atual.duracao_min, { field: "duracao_min", defaultValue: 0 })
            : parseNonNegativeNumber(payload.duracao_min, { field: "duracao_min", defaultValue: 0 }),
        data_hora: parseISODateTime(dataHoraAtual, { field: "data_hora", allowNull: true }),
        observacao: String(observacaoAtual || "").trim() || null,
      };

      if (!entrada.tipo) throw new AppError("Tipo de treino e obrigatorio.", 400, "VALIDACAO_DADOS");

      await treinosRepositorio.atualizar(usuarioId, id, entrada);
      const atualizado = await treinosRepositorio.buscarPorId(usuarioId, id);
      const treino = mapearTreino(atualizado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(treino, "update"),
      });

      return treino;
    },

    async remover(usuarioId, id) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await treinosRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Treino nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const treino = mapearTreino(atual);
      const removidos = await treinosRepositorio.remover(usuarioId, id);
      if (!removidos) throw new AppError("Treino nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(treino, "remove"),
      });

      return { removido: true };
    },
  };
}
