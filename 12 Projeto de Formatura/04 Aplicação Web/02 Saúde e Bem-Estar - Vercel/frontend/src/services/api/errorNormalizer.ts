import { ApiError } from "@/services/api/adapters/httpAdapter";

function toNumber(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toStringValue(value: unknown, fallback: string): string {
  const normalized = String(value || "").trim();
  return normalized || fallback;
}

export function normalizeApiError(
  error: unknown,
  fallbackMessage: string,
  fallbackCode: string
): ApiError {
  if (error instanceof ApiError) return error;

  if (error && typeof error === "object") {
    const source = error as {
      message?: unknown;
      status?: unknown;
      code?: unknown;
      details?: unknown;
    };

    const message = toStringValue(source.message, fallbackMessage);
    const status = toNumber(source.status, 500);
    const code = toStringValue(source.code, fallbackCode);
    return new ApiError(message, status, code, source.details ?? null);
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 500, fallbackCode);
  }

  return new ApiError(fallbackMessage, 500, fallbackCode);
}

