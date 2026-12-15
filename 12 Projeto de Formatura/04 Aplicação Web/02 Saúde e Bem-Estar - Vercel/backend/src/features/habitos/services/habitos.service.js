import { AppError } from "#shared/errors/app-error.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { parseBoolean } from "#shared/parsing/parse.js";
import { validarPayloadHabito } from "#features/habitos/validators/habitos.validators.js";
import { mapearHabito } from "#features/habitos/models/habitos.model.js";

function buildHorarioLabel(habito = {}) {
  return String(habito.horario || "").trim();
}

function montarPayloadNotificacao(habito = {}, action = "create") {
  const tituloHabito = String(habito.titulo || "Habito").trim() || "Habito";
  const horario = buildHorarioLabel(habito);
  const actionLabel = action === "update" ? "atualizado" : action === "remove" ? "removido" : "criado";

  let mensagem = `Habito "${tituloHabito}" ${actionLabel}.`;
  if (action !== "remove") {
    mensagem = horario
      ? `Habito "${tituloHabito}" configurado para ${horario}.`
      : `Habito "${tituloHabito}" foi salvo sem horario definido.`;
  }

  return {
    categoria: "habitos",
    tipo: `habitos.${action}`,
    titulo: action === "remove" ? `Habito removido: ${tituloHabito}` : `Habito ${actionLabel}: ${tituloHabito}`,
    mensagem,
    origemModulo: "habitos",
    origemId: habito.id,
    chaveDedupe: `habitos:${action}:${habito.id}`,
  };
}

export function criarHabitosService({ habitosRepositorio, notificacoesPublisher }) {
  return {
    async listar(usuarioId, query) {
      const paginacao = paginacaoDaQuery(query || {});
      const [total, rows] = await Promise.all([
        habitosRepositorio.contar(usuarioId),
        habitosRepositorio.listar(usuarioId, paginacao),
      ]);

      return {
        itens: rows.map(mapearHabito),
        total,
      };
    },

    async criar(usuarioId, payload) {
      const entrada = validarPayloadHabito(payload || {});
      const id = await habitosRepositorio.criar(usuarioId, entrada);
      const criado = await habitosRepositorio.buscarPorId(usuarioId, id);
      const habito = mapearHabito(criado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(habito, "create"),
      });

      return habito;
    },

    async atualizar(usuarioId, id, payload) {
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");
      }

      const atual = await habitosRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Habito nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const tituloAtual = payload?.titulo != null ? payload.titulo : atual.titulo;
      const horarioAtual = payload?.horario != null ? payload.horario : atual.horario;

      const entrada = {
        titulo: String(tituloAtual || "").trim(),
        horario: String(horarioAtual || "").trim() || null,
        ativo:
          payload?.ativo == null
            ? parseBoolean(atual.ativo, { field: "ativo", defaultValue: true })
            : parseBoolean(payload.ativo, { field: "ativo", defaultValue: true }),
      };

      if (!entrada.titulo) {
        throw new AppError("Titulo do habito e obrigatorio.", 400, "VALIDACAO_DADOS");
      }

      await habitosRepositorio.atualizar(usuarioId, id, entrada);
      const atualizado = await habitosRepositorio.buscarPorId(usuarioId, id);
      const habito = mapearHabito(atualizado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(habito, "update"),
      });

      return habito;
    },

    async remover(usuarioId, id) {
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");
      }

      const atual = await habitosRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Habito nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const habito = mapearHabito(atual);
      const removidos = await habitosRepositorio.remover(usuarioId, id);
      if (!removidos) throw new AppError("Habito nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(habito, "remove"),
      });

      return { removido: true };
    },
  };
}
