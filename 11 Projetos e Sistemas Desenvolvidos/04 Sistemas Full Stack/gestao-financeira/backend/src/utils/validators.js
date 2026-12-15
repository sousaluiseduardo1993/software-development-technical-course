import { createHttpError } from "./httpError.js";

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toTrimmedString(value) {
  return String(value ?? "").trim();
}

function invalidFieldError(label, code = "VALIDATION_ERROR") {
  return createHttpError(400, `${label} invalido.`, code);
}

export function parseRequiredText(value, label, { minLength = 1 } = {}) {
  const parsed = toTrimmedString(value);
  if (parsed.length < minLength) {
    throw createHttpError(400, `Campo ${label} e obrigatorio.`, "VALIDATION_ERROR");
  }
  return parsed;
}

export function parsePositiveInteger(value, label) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw invalidFieldError(label);
  }
  return parsed;
}

export function parseOptionalPositiveInteger(value, label) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  return parsePositiveInteger(value, label);
}

export function parseOptionalLimit(value, { min = 1, max = 100 } = {}) {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw createHttpError(
      400,
      `limit deve ser um inteiro entre ${min} e ${max}.`,
      "INVALID_LIMIT"
    );
  }

  return parsed;
}

export function parseEnum(value, label, allowedValues) {
  const parsed = toTrimmedString(value);
  if (!allowedValues.includes(parsed)) {
    throw invalidFieldError(label);
  }
  return parsed;
}

export function parseOptionalEnum(value, label, allowedValues) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  return parseEnum(value, label, allowedValues);
}

export function normalizeEmail(email) {
  return toTrimmedString(email).toLowerCase();
}

export function isValidIsoDate(value) {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearText, monthText, dayText] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() + 1 === month &&
    utcDate.getUTCDate() === day
  );
}

export function assertIsoDate(value, label) {
  if (!isValidIsoDate(value)) {
    throw createHttpError(400, `${label} deve ser uma data valida no formato YYYY-MM-DD.`, "INVALID_DATE");
  }
}
