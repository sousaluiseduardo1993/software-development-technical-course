import { parsePositiveInt } from "#shared/parsing/parse.js";

export function validarUsuarioIdExportacao(value) {
  return parsePositiveInt(value, { field: "usuario" });
}
