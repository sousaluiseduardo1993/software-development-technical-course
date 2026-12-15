import { AppError } from "#shared/errors/app-error.js";
import { paginacaoDaQuery } from "#shared/pagination/pagination.js";
import { validarPayloadAgenda } from "#features/agenda/validators/agenda.validators.js";
import { mapearEventoAgenda } from "#features/agenda/models/agenda.model.js";

function buildAgendaDateTimeLabel(evento = {}) {
  const data = String(evento.data_evento || "").trim();
  const hora = String(evento.hora_evento || "").trim();
  return [data, hora].filter(Boolean).join(" ");
}

function montarPayloadNotificacao(evento = {}, action = "create") {
  const tituloEvento = String(evento.titulo || "Evento").trim() || "Evento";
  const descricao = String(evento.descricao || "").trim();
  const dataHora = buildAgendaDateTimeLabel(evento);
  const actionLabel = action === "update" ? "atualizado" : action === "remove" ? "removido" : "criado";

  const messageParts = [];
  if (action === "remove") {
    messageParts.push(`Evento "${tituloEvento}" removido da agenda.`);
  } else {
    if (descricao) messageParts.push(descricao);
    if (dataHora) messageParts.push(`Data e hora: ${dataHora}.`);
    if (!messageParts.length) messageParts.push(`Evento ${tituloEvento} salvo na agenda.`);
  }

  return {
    categoria: "agenda",
    tipo: `agenda.${action}`,
    titulo:
      action === "remove"
        ? `Evento removido: ${tituloEvento}`
        : `Evento ${actionLabel} na agenda: ${tituloEvento}`,
    mensagem: messageParts.join(" "),
    origemModulo: "agenda",
    origemId: evento.id,
    chaveDedupe: `agenda:${action}:${evento.id}`,
  };
}

export function criarAgendaService({ agendaRepositorio, notificacoesPublisher }) {
  return {
    async listar(usuarioId, query) {
      const paginacao = paginacaoDaQuery(query || {});
      const [total, rows] = await Promise.all([
        agendaRepositorio.contar(usuarioId),
        agendaRepositorio.listar(usuarioId, paginacao),
      ]);
      return { total, itens: rows.map(mapearEventoAgenda) };
    },

    async criar(usuarioId, payload) {
      const entrada = validarPayloadAgenda(payload || {});
      const id = await agendaRepositorio.criar(usuarioId, entrada);
      const criado = await agendaRepositorio.buscarPorId(usuarioId, id);
      const evento = mapearEventoAgenda(criado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(evento, "create"),
      });

      return evento;
    },

    async atualizar(usuarioId, id, payload) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await agendaRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Evento nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const entrada = validarPayloadAgenda({
        titulo: payload?.titulo != null ? payload.titulo : atual.titulo,
        descricao: payload?.descricao != null ? payload.descricao : atual.descricao,
        data_evento: payload?.data_evento != null ? payload.data_evento : atual.data_evento,
        hora_evento: payload?.hora_evento != null ? payload.hora_evento : atual.hora_evento,
      });

      await agendaRepositorio.atualizar(usuarioId, id, entrada);
      const atualizado = await agendaRepositorio.buscarPorId(usuarioId, id);
      const evento = mapearEventoAgenda(atualizado);

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(evento, "update"),
      });

      return evento;
    },

    async remover(usuarioId, id) {
      if (!Number.isInteger(id) || id <= 0) throw new AppError("Identificador invalido.", 400, "VALIDACAO_DADOS");

      const atual = await agendaRepositorio.buscarPorId(usuarioId, id);
      if (!atual) throw new AppError("Evento nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      const evento = mapearEventoAgenda(atual);
      const removidos = await agendaRepositorio.remover(usuarioId, id);
      if (!removidos) throw new AppError("Evento nao encontrado.", 404, "RECURSO_NAO_ENCONTRADO");

      await notificacoesPublisher?.publicar({
        usuarioId,
        ...montarPayloadNotificacao(evento, "remove"),
      });

      return { removido: true };
    },
  };
}
