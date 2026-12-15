import { parseBoolean, parseHHMM, parseTrimmedString } from "#shared/parsing/parse.js";

export function validarPayloadHabito(payload = {}) {
  const titulo = parseTrimmedString(payload.titulo, {
    field: "titulo",
    minLength: 1,
    maxLength: 120,
  });
  const horario = parseHHMM(payload.horario, { field: "horario", allowNull: true });
  const ativo = parseBoolean(payload.ativo, { field: "ativo", defaultValue: true });

  return {
    titulo,
    horario: horario || null,
    ativo,
  };
}
