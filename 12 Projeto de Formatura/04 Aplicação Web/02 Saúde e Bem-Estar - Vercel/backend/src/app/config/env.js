import dotenv from "dotenv";

dotenv.config({ quiet: true });

function paraBooleano(valor, padrao = false) {
  if (valor == null || valor === "") return padrao;
  return ["1", "true", "yes", "sim"].includes(String(valor).trim().toLowerCase());
}

function paraNumero(valor, padrao) {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : padrao;
}

function paraLista(valor) {
  return String(valor || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const ambiente = process.env.NODE_ENV || "development";
const producao = ambiente === "production";

export const env = {
  ambiente,
  porta: paraNumero(process.env.PORT, 3006),

  databaseUrl: process.env.DATABASE_URL || "",
  dbTimeoutMs: paraNumero(process.env.DB_CONNECT_TIMEOUT_MS, 10000),
  dbStatementTimeoutMs: paraNumero(process.env.DB_STATEMENT_TIMEOUT_MS, 15000),
  dbIdleTimeoutMs: paraNumero(process.env.DB_IDLE_TIMEOUT_MS, 30000),
  dbConnectionLimit: paraNumero(process.env.DB_CONNECTION_LIMIT, 5),
  dbSslEnabled: paraBooleano(process.env.DB_SSL_ENABLED, producao),
  dbSslRejectUnauthorized: paraBooleano(process.env.DB_SSL_REJECT_UNAUTHORIZED, true),
  dbSslCaBase64: process.env.DB_SSL_CA_BASE64 || "",

  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",
  refreshTokenTtlDays: paraNumero(process.env.REFRESH_TOKEN_TTL_DAYS, 30),
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || "sbe_refresh",

  corsOrigins: paraLista(process.env.CORS_ORIGINS),
  frontendUrl: process.env.FRONTEND_URL || "",
  appUrl: process.env.APP_URL || "",

  allowLocalAuthBypass: paraBooleano(process.env.ALLOW_LOCAL_AUTH_BYPASS, false),
  localBypassUserId: paraNumero(process.env.LOCAL_BYPASS_USER_ID, 0),
  localDevEmail: String(process.env.LOCAL_DEV_EMAIL || "local@saude-bem-estar.dev").trim(),
  localDevPassword: process.env.LOCAL_DEV_PASSWORD || "",

  trustProxy: paraBooleano(process.env.TRUST_PROXY, false),
  rateLimitAuthWindowMs: paraNumero(process.env.RATE_LIMIT_AUTH_WINDOW_MS, 60000),
  rateLimitAuthMax: paraNumero(process.env.RATE_LIMIT_AUTH_MAX, 10),
  rateLimitAdminStepUpWindowMs: paraNumero(process.env.RATE_LIMIT_ADMIN_STEP_UP_WINDOW_MS, 60000),
  rateLimitAdminStepUpMax: paraNumero(process.env.RATE_LIMIT_ADMIN_STEP_UP_MAX, 5),
  rateLimitInternalWindowMs: paraNumero(process.env.RATE_LIMIT_INTERNAL_WINDOW_MS, 3600000),
  rateLimitInternalMax: paraNumero(process.env.RATE_LIMIT_INTERNAL_MAX, 20),

  adminStepUpTtlMinutes: paraNumero(process.env.ADMIN_STEP_UP_TTL_MINUTES, 10),
  adminSoftDeleteRetentionDays: paraNumero(process.env.ADMIN_SOFT_DELETE_RETENTION_DAYS, 30),

  smtpHost: process.env.EMAIL_HOST || "",
  smtpPort: paraNumero(process.env.EMAIL_PORT, 587),
  smtpSecure: paraBooleano(process.env.EMAIL_SECURE, false),
  smtpUser: process.env.EMAIL_USER || "",
  smtpPass: process.env.EMAIL_PASS || "",
  smtpFrom: process.env.EMAIL_FROM || "",
  resetPasswordUrl: process.env.RESET_PASSWORD_URL || "",
  exposeResetToken: paraBooleano(process.env.EXPOSE_RESET_TOKEN, false),

  cronSecret: process.env.CRON_SECRET || "",
  enableNotificationJob: paraBooleano(process.env.ENABLE_NOTIFICATION_JOB, false),
  notificationsRetentionDays: paraNumero(process.env.NOTIFICATIONS_RETENTION_DAYS, 30),
  revokedSessionRetentionDays: paraNumero(process.env.AUTH_REVOKED_SESSION_RETENTION_DAYS, 30),
  loginAuditRetentionDays: paraNumero(process.env.LOGIN_AUDIT_RETENTION_DAYS, 90),
  rateLimitRetentionHours: paraNumero(process.env.RATE_LIMIT_RETENTION_HOURS, 24),
  billingMode: String(process.env.BILLING_MODE || (producao ? "disabled" : "demo")).trim().toLowerCase(),
  exportMaxRowsPerCollection: paraNumero(process.env.EXPORT_MAX_ROWS_PER_COLLECTION, 5000),
};

function validarNumeroPositivo(valor, nome) {
  if (!Number.isFinite(valor) || valor <= 0) {
    throw new Error(`Configuracao invalida: ${nome} deve ser um numero positivo.`);
  }
}

function validarTextoObrigatorio(valor, nome) {
  if (!String(valor || "").trim()) {
    throw new Error(`Configuracao invalida: ${nome} e obrigatoria.`);
  }
}

function obterUrlAbsoluta(valor, nome, protocolosPermitidos = ["http:", "https:"]) {
  validarTextoObrigatorio(valor, nome);
  try {
    const url = new URL(String(valor).trim());
    if (!protocolosPermitidos.includes(url.protocol)) throw new Error("protocolo_invalido");
    return url;
  } catch {
    throw new Error(`Configuracao invalida: ${nome} deve ser uma URL absoluta.`);
  }
}

function validarSecretForte(valor, nome) {
  validarTextoObrigatorio(valor, nome);
  const texto = String(valor).trim();
  if (texto.length < 32 || /troque|change|example|placeholder/i.test(texto)) {
    throw new Error(`Configuracao invalida: ${nome} deve ter pelo menos 32 caracteres sem placeholder.`);
  }
}

function smtpFoiConfigurado() {
  return [
    "EMAIL_HOST",
    "EMAIL_PORT",
    "EMAIL_SECURE",
    "EMAIL_USER",
    "EMAIL_PASS",
    "EMAIL_FROM",
    "RESET_PASSWORD_URL",
  ].some((nome) => String(process.env[nome] || "").trim());
}

function validarUrlProducao(valor, nome) {
  const url = obterUrlAbsoluta(valor, nome, ["https:"]);
  if (["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
    throw new Error(`Configuracao invalida: ${nome} nao pode apontar para localhost em producao.`);
  }
  return url;
}

function validarDatabaseUrl() {
  const url = obterUrlAbsoluta(env.databaseUrl, "DATABASE_URL", ["postgres:", "postgresql:"]);
  if (!url.pathname || url.pathname === "/") {
    throw new Error("Configuracao invalida: DATABASE_URL deve informar o banco de dados.");
  }
  if (producao && ["localhost", "127.0.0.1", "::1"].includes(url.hostname)) {
    throw new Error("Configuracao invalida: DATABASE_URL nao pode apontar para localhost em producao.");
  }
}

export function validarAmbiente() {
  validarDatabaseUrl();
  validarTextoObrigatorio(env.jwtSecret, "JWT_SECRET");

  validarNumeroPositivo(env.porta, "PORT");
  validarNumeroPositivo(env.dbTimeoutMs, "DB_CONNECT_TIMEOUT_MS");
  validarNumeroPositivo(env.dbStatementTimeoutMs, "DB_STATEMENT_TIMEOUT_MS");
  validarNumeroPositivo(env.dbIdleTimeoutMs, "DB_IDLE_TIMEOUT_MS");
  validarNumeroPositivo(env.dbConnectionLimit, "DB_CONNECTION_LIMIT");
  validarNumeroPositivo(env.refreshTokenTtlDays, "REFRESH_TOKEN_TTL_DAYS");
  validarNumeroPositivo(env.rateLimitAuthWindowMs, "RATE_LIMIT_AUTH_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitAuthMax, "RATE_LIMIT_AUTH_MAX");
  validarNumeroPositivo(env.rateLimitAdminStepUpWindowMs, "RATE_LIMIT_ADMIN_STEP_UP_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitAdminStepUpMax, "RATE_LIMIT_ADMIN_STEP_UP_MAX");
  validarNumeroPositivo(env.rateLimitInternalWindowMs, "RATE_LIMIT_INTERNAL_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitInternalMax, "RATE_LIMIT_INTERNAL_MAX");
  validarNumeroPositivo(env.adminStepUpTtlMinutes, "ADMIN_STEP_UP_TTL_MINUTES");
  validarNumeroPositivo(env.adminSoftDeleteRetentionDays, "ADMIN_SOFT_DELETE_RETENTION_DAYS");
  validarNumeroPositivo(env.notificationsRetentionDays, "NOTIFICATIONS_RETENTION_DAYS");
  validarNumeroPositivo(env.revokedSessionRetentionDays, "AUTH_REVOKED_SESSION_RETENTION_DAYS");
  validarNumeroPositivo(env.loginAuditRetentionDays, "LOGIN_AUDIT_RETENTION_DAYS");
  validarNumeroPositivo(env.rateLimitRetentionHours, "RATE_LIMIT_RETENTION_HOURS");
  validarNumeroPositivo(env.exportMaxRowsPerCollection, "EXPORT_MAX_ROWS_PER_COLLECTION");
  validarNumeroPositivo(env.smtpPort, "EMAIL_PORT");

  if (env.dbSslCaBase64) {
    const decoded = Buffer.from(env.dbSslCaBase64, "base64").toString("utf8");
    if (!decoded.includes("BEGIN CERTIFICATE")) {
      throw new Error("Configuracao invalida: DB_SSL_CA_BASE64 deve conter um certificado PEM em base64.");
    }
  }

  if (env.allowLocalAuthBypass && !env.localDevPassword) {
    throw new Error("Configuracao invalida: LOCAL_DEV_PASSWORD e obrigatoria quando o bypass local esta ativo.");
  }

  if (emProducao()) {
    validarSecretForte(env.jwtSecret, "JWT_SECRET");
    validarUrlProducao(env.frontendUrl, "FRONTEND_URL");
    validarUrlProducao(env.appUrl, "APP_URL");

    if (env.cronSecret) {
      validarSecretForte(env.cronSecret, "CRON_SECRET");
    }

    if (smtpFoiConfigurado()) {
      validarTextoObrigatorio(env.smtpHost, "EMAIL_HOST");
      validarTextoObrigatorio(env.smtpUser, "EMAIL_USER");
      validarTextoObrigatorio(env.smtpPass, "EMAIL_PASS");
      validarTextoObrigatorio(env.smtpFrom, "EMAIL_FROM");
      validarUrlProducao(env.resetPasswordUrl, "RESET_PASSWORD_URL");
    }

    if (!env.trustProxy) throw new Error("Configuracao invalida: TRUST_PROXY deve ser true em producao.");
    if (!env.dbSslEnabled) throw new Error("Configuracao invalida: DB_SSL_ENABLED deve ser true em producao.");
    if (!env.corsOrigins.length) throw new Error("Configuracao invalida: CORS_ORIGINS e obrigatoria em producao.");
    if (env.allowLocalAuthBypass) throw new Error("Configuracao invalida: bypass local nao pode ser ativo em producao.");
    if (env.exposeResetToken) throw new Error("Configuracao invalida: EXPOSE_RESET_TOKEN deve ser false em producao.");
    if (env.enableNotificationJob) throw new Error("Configuracao invalida: use o endpoint interno, nao setInterval, em producao.");
    if (env.billingMode !== "disabled") {
      throw new Error("Configuracao invalida: BILLING_MODE deve ser disabled em producao sem provedor real.");
    }

    for (const origem of env.corsOrigins) validarUrlProducao(origem, "CORS_ORIGINS");
  }

  if (!["demo", "disabled"].includes(env.billingMode)) {
    throw new Error("Configuracao invalida: BILLING_MODE deve ser demo ou disabled.");
  }

}

export function resumoConexaoDb() {
  try {
    const parsed = new URL(env.databaseUrl);
    const usuario = decodeURIComponent(parsed.username || "usuario");
    const porta = parsed.port || "5432";
    const db = parsed.pathname.replace(/^\//, "") || "saude_bem_estar";
    return `postgres: ${usuario}@${parsed.hostname}:${porta}/${db}`;
  } catch {
    return "postgres: url-invalida";
  }
}

export function emProducao() {
  return env.ambiente === "production";
}

export function isPostgres() {
  return true;
}
