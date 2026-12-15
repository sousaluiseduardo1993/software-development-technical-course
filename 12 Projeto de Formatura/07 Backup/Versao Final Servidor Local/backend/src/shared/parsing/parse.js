import { AppError } from "#shared/errors/app-error.js";

function erroValidacao(mensagem) {
  return new AppError(mensagem, 400, "VALIDACAO_DADOS");
}

export function parseTrimmedString(
  value,
  {
    field = "valor",
    minLength = 0,
    maxLength = Number.MAX_SAFE_INTEGER,
    allowNull = false,
    defaultValue = "",
  } = {}
) {
  const texto = String(value ?? defaultValue).trim();
  if (!texto) {
    if (allowNull) return null;
    if (minLength > 0) throw erroValidacao(`${field} invalido.`);
    return "";
  }

  if (texto.length < minLength || texto.length > maxLength) {
    throw erroValidacao(`${field} invalido.`);
  }

  return texto;
}

export function parsePositiveInt(value, { field = "valor", min = 1, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (value == null || String(value).trim() === "") {
    throw erroValidacao(`${field} invalido.`);
  }

  const numero = Number(value);
  if (!Number.isInteger(numero) || numero < min || numero > max) {
    throw erroValidacao(`${field} invalido.`);
  }

  return numero;
}

export function parseNonNegativeNumber(
  value,
  { field = "valor", allowNull = false, defaultValue = 0, max = Number.MAX_SAFE_INTEGER } = {}
) {
  if (value == null || String(value).trim() === "") {
    if (allowNull) return null;
    return defaultValue;
  }

  const numero = Number(value);
  if (!Number.isFinite(numero) || numero < 0 || numero > max) {
    throw erroValidacao(`${field} invalido.`);
  }

  return numero;
}

export function parseBoolean(value, { field = "valor", defaultValue = false } = {}) {
  if (value == null || String(value).trim() === "") return defaultValue;

  if (typeof value === "boolean") return value;

  if (typeof value === "number") {
    if (value === 1) return true;
    if (value === 0) return false;
    throw erroValidacao(`${field} invalido.`);
  }

  const normalizado = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "sim", "on"].includes(normalizado)) return true;
  if (["0", "false", "no", "nao", "off"].includes(normalizado)) return false;

  throw erroValidacao(`${field} invalido.`);
}

export function parseISODate(value, { field = "data", allowNull = false } = {}) {
  const texto = String(value || "").trim();
  if (!texto) {
    if (allowNull) return null;
    throw erroValidacao(`${field} invalida.`);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
    throw erroValidacao(`${field} invalida.`);
  }

  const [ano, mes, dia] = texto.split("-").map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));

  if (
    Number.isNaN(data.getTime()) ||
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() !== mes - 1 ||
    data.getUTCDate() !== dia
  ) {
    throw erroValidacao(`${field} invalida.`);
  }

  return texto;
}

export function parseHHMM(value, { field = "hora", allowNull = false } = {}) {
  const texto = String(value || "").trim();
  if (!texto) {
    if (allowNull) return null;
    throw erroValidacao(`${field} invalida.`);
  }

  const match = texto.match(/^(\d{2}):(\d{2})$/);
  if (!match) {
    throw erroValidacao(`${field} invalida.`);
  }

  const hora = Number(match[1]);
  const minuto = Number(match[2]);
  if (!Number.isInteger(hora) || !Number.isInteger(minuto) || hora < 0 || hora > 23 || minuto < 0 || minuto > 59) {
    throw erroValidacao(`${field} invalida.`);
  }

  return `${String(hora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`;
}

export function parseISODateTime(value, { field = "data_hora", allowNull = false } = {}) {
  const texto = String(value || "").trim();
  if (!texto) {
    if (allowNull) return null;
    throw erroValidacao(`${field} invalida.`);
  }

  const match = texto.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})(?::\d{2})?$/);
  if (!match) {
    throw erroValidacao(`${field} invalida.`);
  }

  const data = parseISODate(match[1], { field });
  const hora = parseHHMM(match[2], { field });
  return `${data}T${hora}`;
}
