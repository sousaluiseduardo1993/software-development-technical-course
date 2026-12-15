import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import type { Dayjs } from "dayjs";

dayjs.extend(customParseFormat);

function buildLocalDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): Date | null {
  const date = new Date(year, month - 1, day, hour, minute, second, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute ||
    date.getSeconds() !== second
  ) {
    return null;
  }
  return date;
}

function parseLocalDateString(value: unknown): Date | null {
  const trimmed = String(value || "").trim();
  if (!trimmed) return null;

  const dateOnlyMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, y, m, d] = dateOnlyMatch;
    return buildLocalDate(Number(y), Number(m), Number(d));
  }

  const dateTimeMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/
  );
  if (dateTimeMatch) {
    const [, y, m, d, hh, mm, ss] = dateTimeMatch;
    return buildLocalDate(Number(y), Number(m), Number(d), Number(hh), Number(mm), Number(ss || 0));
  }

  return null;
}

export function toDate(value: unknown): Date | null {
  if (value instanceof Date) {
    const copy = new Date(value.getTime());
    return Number.isNaN(copy.getTime()) ? null : copy;
  }

  const local = parseLocalDateString(value);
  if (local) return local;

  const date = new Date(String(value ?? ""));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: unknown, locale = "pt-BR"): string {
  const date = toDate(value);
  return date ? date.toLocaleDateString(locale) : "";
}

export function formatDateTime(value: unknown, locale = "pt-BR"): string {
  const date = toDate(value);
  return date
    ? date.toLocaleString(locale, {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
}

export function formatTime(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\d{2}:\d{2}/.test(trimmed)) return trimmed.slice(0, 5);
  }
  const date = toDate(value);
  return date ? date.toTimeString().slice(0, 5) : "";
}

export function isSameDay(a: unknown, b: unknown = new Date()): boolean {
  const d1 = toDate(a);
  const d2 = toDate(b);
  if (!d1 || !d2) return false;
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

export function todayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDayjs(value: unknown, format: string): Dayjs | null {
  if (!value) return null;
  if (dayjs.isDayjs(value)) {
    return value.isValid() ? value : null;
  }
  const normalizedValue =
    value instanceof Date || typeof value === "string" || typeof value === "number"
      ? value
      : String(value);
  const parsed = dayjs(normalizedValue, format, true);
  return parsed.isValid() ? parsed : null;
}

export function toDayjsDate(value: unknown): Dayjs | null {
  return parseDayjs(value, "YYYY-MM-DD");
}

export function toDayjsTime(value: unknown): Dayjs | null {
  return parseDayjs(value, "HH:mm");
}

export function toDayjsDateTime(value: unknown): Dayjs | null {
  return parseDayjs(value, "YYYY-MM-DDTHH:mm");
}

export function fromDayjsDate(value: unknown): string {
  return dayjs.isDayjs(value) && value.isValid() ? value.format("YYYY-MM-DD") : "";
}

export function fromDayjsTime(value: unknown): string {
  return dayjs.isDayjs(value) && value.isValid() ? value.format("HH:mm") : "";
}

export function fromDayjsDateTime(value: unknown): string {
  return dayjs.isDayjs(value) && value.isValid() ? value.format("YYYY-MM-DDTHH:mm") : "";
}
