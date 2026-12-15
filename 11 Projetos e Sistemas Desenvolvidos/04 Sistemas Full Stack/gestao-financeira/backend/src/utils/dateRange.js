import { createHttpError } from "./httpError.js";
import { assertIsoDate } from "./validators.js";

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    startDate: formatDate(start),
    endDate: formatDate(end)
  };
}

export function resolveDateRange({ startDate, endDate }) {
  if (!startDate && !endDate) {
    return getCurrentMonthRange();
  }

  if (!startDate || !endDate) {
    throw createHttpError(400, "startDate e endDate devem ser informados juntos.", "INVALID_DATE_RANGE");
  }

  assertIsoDate(startDate, "startDate");
  assertIsoDate(endDate, "endDate");

  if (startDate > endDate) {
    throw createHttpError(400, "startDate nao pode ser maior que endDate.", "INVALID_DATE_RANGE");
  }

  return { startDate, endDate };
}
