const DEFAULT_TIMEOUT_MS = 15000;
const DEFAULT_APP_NAME = "Saúde e Bem-Estar";
const DEFAULT_SUPPORT_EMAIL = "luiseduardosenacdf@gmail.com";

type RuntimeEnvKey =
  | "VITE_API_BASE_URL"
  | "VITE_API_TIMEOUT_MS"
  | "VITE_APP_NAME"
  | "VITE_SUPPORT_EMAIL"
  | "VITE_BILLING_MODE"
  | "VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED";

export type RuntimeConfig = {
  apiBaseUrl: string;
  apiTimeoutMs: number;
  appName: string;
  supportEmail: string;
  billingMode: "demo" | "disabled";
  mobileQuickActionsCardEnabled: boolean;
};

type RuntimeConfigErrorDetails = {
  received?: string;
};

let cachedConfig: RuntimeConfig | null = null;

export class RuntimeConfigError extends Error {
  details: RuntimeConfigErrorDetails;

  constructor(message: string, details: RuntimeConfigErrorDetails = {}) {
    super(message);
    this.name = "RuntimeConfigError";
    this.details = details;
  }
}

function readRawEnv(name: RuntimeEnvKey): string | undefined {
  const runtimeEnv = typeof window !== "undefined" ? window.__SBE_ENV__ : undefined;
  if (runtimeEnv && name in runtimeEnv) {
    return runtimeEnv[name];
  }

  let fromImportMeta: string | boolean | undefined;
  if (name === "VITE_API_BASE_URL") fromImportMeta = import.meta.env.VITE_API_BASE_URL;
  if (name === "VITE_API_TIMEOUT_MS") fromImportMeta = import.meta.env.VITE_API_TIMEOUT_MS;
  if (name === "VITE_APP_NAME") fromImportMeta = import.meta.env.VITE_APP_NAME;
  if (name === "VITE_SUPPORT_EMAIL") fromImportMeta = import.meta.env.VITE_SUPPORT_EMAIL;
  if (name === "VITE_BILLING_MODE") fromImportMeta = import.meta.env.VITE_BILLING_MODE;
  if (name === "VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED") {
    fromImportMeta = import.meta.env.VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED;
  }

  if (typeof fromImportMeta === "string") {
    return fromImportMeta;
  }

  if (fromImportMeta == null) {
    return undefined;
  }

  return String(fromImportMeta);
}

function normalizeAppName(value: unknown): string {
  const configured = String(value || "").trim();
  if (!configured) return DEFAULT_APP_NAME;
  return configured;
}

function normalizeSupportEmail(value: unknown): string {
  const configured = String(value || DEFAULT_SUPPORT_EMAIL).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(configured)) {
    throw new RuntimeConfigError("VITE_SUPPORT_EMAIL must be a valid email address.");
  }
  return configured;
}

function parsePositiveInteger(value: unknown, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.round(parsed);
}

function parseBoolean(value: unknown, fallback: boolean): boolean {
  if (value === undefined || value === null || value === "") return fallback;

  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  return fallback;
}

function normalizeBaseUrl(rawValue: unknown): string {
  const value = String(rawValue || "").trim();
  if (!value) return "";

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new RuntimeConfigError("VITE_API_BASE_URL must be a valid absolute URL.", {
      received: value,
    });
  }

  if (isProductionRuntime()) {
    const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
    if (url.protocol !== "https:" || localHosts.has(url.hostname.toLowerCase())) {
      throw new RuntimeConfigError(
        "VITE_API_BASE_URL must use HTTPS and cannot point to localhost in production.",
        { received: value }
      );
    }
  }

  return url.origin + url.pathname.replace(/\/+$/, "");
}

function isProductionRuntime(): boolean {
  return import.meta.env.PROD === true;
}

function resolveApiBaseUrl(): string {
  const configured = normalizeBaseUrl(readRawEnv("VITE_API_BASE_URL"));
  if (configured) return configured;

  throw new RuntimeConfigError(
    "VITE_API_BASE_URL is required in every environment. Configure frontend/.env before boot."
  );
}

function buildRuntimeConfig(): RuntimeConfig {
  const defaultMobileQuickActionsCardEnabled = !isProductionRuntime();

  const configuredBillingMode = String(readRawEnv("VITE_BILLING_MODE") || "").trim().toLowerCase();
  const billingMode = configuredBillingMode || (isProductionRuntime() ? "disabled" : "demo");
  if (!(["demo", "disabled"] as string[]).includes(billingMode)) {
    throw new RuntimeConfigError("VITE_BILLING_MODE must be demo or disabled.");
  }
  if (isProductionRuntime() && billingMode !== "disabled") {
    throw new RuntimeConfigError("VITE_BILLING_MODE must be disabled in production without a real provider.");
  }

  return {
    apiBaseUrl: resolveApiBaseUrl(),
    apiTimeoutMs: parsePositiveInteger(readRawEnv("VITE_API_TIMEOUT_MS"), DEFAULT_TIMEOUT_MS),
    appName: normalizeAppName(readRawEnv("VITE_APP_NAME")),
    supportEmail: normalizeSupportEmail(readRawEnv("VITE_SUPPORT_EMAIL")),
    billingMode: billingMode as "demo" | "disabled",
    mobileQuickActionsCardEnabled: parseBoolean(
      readRawEnv("VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED"),
      defaultMobileQuickActionsCardEnabled
    ),
  };
}

export function getRuntimeConfig(): RuntimeConfig {
  if (!cachedConfig) {
    cachedConfig = buildRuntimeConfig();
  }

  return cachedConfig;
}

export function resetRuntimeConfigCache() {
  cachedConfig = null;
}
