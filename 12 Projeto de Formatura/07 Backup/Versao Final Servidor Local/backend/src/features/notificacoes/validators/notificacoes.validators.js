import { AppError } from "#shared/errors/app-error.js";
import { parsePositiveInt, parseTrimmedString } from "#shared/parsing/parse.js";

const STATUS_VALIDOS = new Set(["all", "unread"]);
const PADRAO_FILTRO_TEXTO = /^[a-z0-9._:-]+$/;

function validarFiltroTexto(value, { field, maxLength = 80 } = {}) {
  const texto = parseTrimmedString(value, {
    field,
    maxLength,
    allowNull: true,
  });
  if (!texto) return null;

  const normalizado = texto.toLowerCase();
  if (!PADRAO_FILTRO_TEXTO.test(normalizado)) {
    throw new AppError(`${field} invalido.`, 400, "VALIDACAO_DADOS");
  }
  return normalizado;
}

export function validarFiltrosNotificacoes(query = {}) {
  const status = String(query.status || "all")
    .trim()
    .toLowerCase();

  if (!STATUS_VALIDOS.has(status)) {
    throw new AppError("Filtro status invalido. Use all ou unread.", 400, "VALIDACAO_DADOS");
  }

  return {
    status,
    categoria: validarFiltroTexto(query.categoria, { field: "categoria", maxLength: 40 }),
    tipo: validarFiltroTexto(query.tipo, { field: "tipo", maxLength: 80 }),
  };
}

export function validarIdNotificacao(value) {
  return parsePositiveInt(value, { field: "id da notificacao" });
}
