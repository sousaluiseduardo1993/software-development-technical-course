import { AppError } from "#shared/errors/app-error.js";
import { parseISODateTime, parseNonNegativeNumber, parseTrimmedString } from "#shared/parsing/parse.js";

export function validarPayloadRefeicao(payload = {}) {
  const titulo = parseTrimmedString(payload.titulo, {
    field: "titulo",
    minLength: 1,
    maxLength: 120,
  });

  return {
    titulo,
    tipo_refeicao: parseTrimmedString(payload.tipo_refeicao, {
      field: "tipo_refeicao",
      maxLength: 80,
      allowNull: true,
    }),
    calorias: parseNonNegativeNumber(payload.calorias, {
      field: "calorias",
      defaultValue: 0,
      max: 2147483647,
    }),
    data_hora: parseISODateTime(payload.data_hora, { field: "data_hora", allowNull: true }),
    descricao: parseTrimmedString(payload.descricao, {
      field: "descricao",
      maxLength: 65535,
      allowNull: true,
    }),
    observacao: parseTrimmedString(payload.observacao, {
      field: "observacao",
      maxLength: 65535,
      allowNull: true,
    }),
  };
}
