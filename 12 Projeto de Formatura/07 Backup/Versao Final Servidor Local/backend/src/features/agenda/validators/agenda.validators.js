import { AppError } from "#shared/errors/app-error.js";
import { parseHHMM, parseISODate, parseTrimmedString } from "#shared/parsing/parse.js";

export function validarPayloadAgenda(payload = {}) {
  const titulo = parseTrimmedString(payload.titulo, {
    field: "titulo",
    minLength: 1,
    maxLength: 120,
  });

  const dataEvento = parseISODate(payload.data_evento, { field: "data_evento" });
  const horaEvento = parseHHMM(payload.hora_evento, { field: "hora_evento" });

  return {
    titulo,
    descricao: parseTrimmedString(payload.descricao, {
      field: "descricao",
      maxLength: 65535,
      allowNull: true,
    }),
    data_evento: dataEvento,
    hora_evento: horaEvento,
  };
}
