import { AppError } from "#shared/errors/app-error.js";
import { parseISODateTime, parseNonNegativeNumber, parseTrimmedString } from "#shared/parsing/parse.js";

export function validarPayloadTreino(payload = {}) {
  const tipo = parseTrimmedString(payload.tipo, {
    field: "tipo",
    minLength: 1,
    maxLength: 120,
  });

  return {
    tipo,
    grupo_muscular: parseTrimmedString(payload.grupo_muscular, {
      field: "grupo_muscular",
      maxLength: 120,
      allowNull: true,
    }),
    duracao_min: parseNonNegativeNumber(payload.duracao_min, {
      field: "duracao_min",
      defaultValue: 0,
      max: 2147483647,
    }),
    data_hora: parseISODateTime(payload.data_hora, { field: "data_hora", allowNull: true }),
    observacao: parseTrimmedString(payload.observacao, {
      field: "observacao",
      maxLength: 65535,
      allowNull: true,
    }),
  };
}
