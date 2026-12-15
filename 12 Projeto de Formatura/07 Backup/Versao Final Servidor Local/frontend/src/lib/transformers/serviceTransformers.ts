export function firstDefined<T>(...values: Array<T | null | undefined>): T | undefined {
  for (const value of values) {
    if (value !== undefined && value !== null) return value;
  }
  return undefined;
}

export function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function toStringValue(value: unknown, fallback = ""): string {
  const selected = firstDefined(value, fallback);
  if (selected === undefined || selected === null) return fallback;
  return String(selected);
}

export function toBoolean(value: unknown, fallback = false): boolean {
  if (value === undefined || value === null) return fallback;

  if (typeof value === "boolean") return value;

  if (typeof value === "number") {
    if (value === 1) return true;
    if (value === 0) return false;
    return fallback;
  }

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["1", "true", "yes", "sim", "on"].includes(normalized)) return true;
    if (["0", "false", "no", "nao", "não", "off"].includes(normalized)) return false;
  }

  return fallback;
}

export function toArray<T = unknown>(value: unknown): T[] {
  return Array.isArray(value) ? value : [];
}


