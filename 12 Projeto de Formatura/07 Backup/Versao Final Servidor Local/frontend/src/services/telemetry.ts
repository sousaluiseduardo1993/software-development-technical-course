import { logger } from "@/services/logger";

const MAX_DIAGNOSTICS = 50;

type NormalizedError = {
  name: string;
  message: string;
  stack: string;
  code: string;
  status: number;
  details: unknown;
};

export type ErrorTelemetryContext = {
  source?: string;
  action?: string;
  fallback?: string;
  resource?: string;
  method?: string;
  auth?: boolean;
  filename?: string;
  phase?: string;
  componentStack?: string;
  userAgent?: string;
  url?: string;
};

export type ErrorTelemetryPayload = {
  timestamp: string;
  name: string;
  message: string;
  code: string;
  status: number;
  stack: string;
  details: unknown;
  context: ErrorTelemetryContext;
};

function toSafeString(value: unknown, fallback = ""): string {
  const normalized = String(value ?? "").trim();
  return normalized || fallback;
}

function normalizeError(error: unknown): NormalizedError {
  if (!error || typeof error !== "object") {
    return {
      name: "Error",
      message: "Erro desconhecido.",
      stack: "",
      code: "",
      status: 0,
      details: null,
    };
  }

  const source = error as {
    name?: unknown;
    message?: unknown;
    stack?: unknown;
    code?: unknown;
    status?: unknown;
    details?: unknown;
  };

  return {
    name: toSafeString(source.name, "Error"),
    message: toSafeString(source.message, "Erro sem mensagem."),
    stack: typeof source.stack === "string" ? source.stack : "",
    code: toSafeString(source.code),
    status: Number(source.status) || 0,
    details: source.details ?? null,
  };
}

function getDiagnosticsBuffer(): ErrorTelemetryPayload[] {
  if (typeof window === "undefined") return [];

  if (!Array.isArray(window.__SBE_DIAGNOSTICS__)) {
    window.__SBE_DIAGNOSTICS__ = [];
  }

  return window.__SBE_DIAGNOSTICS__ as ErrorTelemetryPayload[];
}

export function buildErrorTelemetryPayload(
  error: unknown,
  context: ErrorTelemetryContext = {}
): ErrorTelemetryPayload {
  const normalized = normalizeError(error);

  return {
    timestamp: new Date().toISOString(),
    name: normalized.name,
    message: normalized.message,
    code: normalized.code,
    status: normalized.status,
    stack: normalized.stack,
    details: normalized.details,
    context: {
      ...context,
      userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
      url: typeof window !== "undefined" ? window.location.href : "",
    },
  };
}

export function reportError(error: unknown, context: ErrorTelemetryContext = {}) {
  const payload = buildErrorTelemetryPayload(error, context);
  const buffer = getDiagnosticsBuffer();

  buffer.unshift(payload);
  if (buffer.length > MAX_DIAGNOSTICS) {
    buffer.length = MAX_DIAGNOSTICS;
  }

  logger.error("telemetry_event", {
    source: "telemetry",
    ...(payload.context?.action ? { action: payload.context.action } : {}),
    details: payload,
  });
  return payload;
}

export function getReportedErrors(): ErrorTelemetryPayload[] {
  const buffer = getDiagnosticsBuffer();
  return [...buffer];
}
