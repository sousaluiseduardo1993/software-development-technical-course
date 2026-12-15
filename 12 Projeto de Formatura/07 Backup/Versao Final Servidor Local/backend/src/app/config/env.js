import dotenv from "dotenv";

dotenv.config({ quiet: true });

function paraBooleano(valor, padrao = false) {
  if (valor == null) return padrao;
  const normalizado = String(valor).trim().toLowerCase();
  return ["1", "true", "yes", "sim"].includes(normalizado);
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

function normalizarEmailLocal(valor) {
  const configurado = String(valor || "").trim();
  if (!configurado || configurado.toLowerCase() === "local@mundofitness.dev") {
    return "local@saude-bem-estar.dev";
  }
  return configurado;
}

export const env = {
  ambiente: process.env.NODE_ENV || "development",
  porta: paraNumero(process.env.PORT, 3006),

  mysqlUrl: process.env.MYSQL_URL || "",
  dbUrl: process.env.MYSQL_URL || "",
  dbDialect: "mysql",
  dbHost: process.env.DB_HOST || "127.0.0.1",
  dbPort: paraNumero(process.env.DB_PORT, 3306),
  dbUser: process.env.DB_USER || "root",
  dbPassword: process.env.DB_PASSWORD || "",
  dbName: process.env.DB_NAME || "mundofitnessdb",
  dbTimeoutMs: paraNumero(process.env.DB_CONNECT_TIMEOUT_MS, 10000),
  dbStatementTimeoutMs: paraNumero(process.env.DB_STATEMENT_TIMEOUT_MS, 15000),
  dbConnectionLimit: paraNumero(process.env.DB_CONNECTION_LIMIT, 10),
  dbSslEnabled: paraBooleano(process.env.DB_SSL_ENABLED, false),
  dbSslRejectUnauthorized: paraBooleano(process.env.DB_SSL_REJECT_UNAUTHORIZED, true),
  dbSslCaBase64: process.env.DB_SSL_CA_BASE64 || "",

  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1h",

  corsOrigins: paraLista(process.env.CORS_ORIGINS),
  frontendUrl: process.env.FRONTEND_URL || "",
  appUrl: process.env.APP_URL || "",

  allowLocalAuthBypass: paraBooleano(process.env.ALLOW_LOCAL_AUTH_BYPASS, false),
  localBypassUserId: paraNumero(process.env.LOCAL_BYPASS_USER_ID, 0),
  localDevEmail: normalizarEmailLocal(process.env.LOCAL_DEV_EMAIL),
  localDevPassword: process.env.LOCAL_DEV_PASSWORD || "123456",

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
  smtpPort: paraNumero(process.env.EMAIL_PORT, 465),
  smtpSecure: paraBooleano(process.env.EMAIL_SECURE, true),
  smtpUser: process.env.EMAIL_USER || "",
  smtpPass: process.env.EMAIL_PASS || "",
  smtpFrom: process.env.EMAIL_FROM || "",
  resetPasswordUrl: process.env.RESET_PASSWORD_URL || "",
  mobileResetPasswordUrl: process.env.MOBILE_RESET_PASSWORD_URL || "",
  mobileConfirmEmailUrl: process.env.MOBILE_CONFIRM_EMAIL_URL || "",
  enableMobileFlow: paraBooleano(process.env.ENABLE_MOBILE_FLOW, false),
  exposeResetToken: paraBooleano(process.env.EXPOSE_RESET_TOKEN, false),

  cronSecret: process.env.CRON_SECRET || "",
  enableNotificationJob: paraBooleano(process.env.ENABLE_NOTIFICATION_JOB, false),
  notificationsRetentionDays: paraNumero(process.env.NOTIFICATIONS_RETENTION_DAYS, 30),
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

function validarUrlAbsoluta(valor, nome, protocolosPermitidos = ["http:", "https:"]) {
  validarTextoObrigatorio(valor, nome);

  try {
    const url = new URL(String(valor).trim());
    if (!protocolosPermitidos.includes(url.protocol)) {
      throw new Error("protocolo_invalido");
    }
  } catch {
    throw new Error(`Configuracao invalida: ${nome} deve ser uma URL absoluta.`);
  }
}

function validarSecretForte(valor, nome) {
  validarTextoObrigatorio(valor, nome);
  const texto = String(valor).trim();
  if (texto.length < 32 || /troque|change|example|placeholder/i.test(texto)) {
    throw new Error(
      `Configuracao invalida: ${nome} deve ter pelo menos 32 caracteres e nao pode usar placeholder.`
    );
  }
}

export function validarAmbiente() {
  const obrigatorias = [{ chave: "jwtSecret", variavel: "JWT_SECRET" }];

  if (!env.dbUrl) {
    obrigatorias.push(
      { chave: "dbHost", variavel: "DB_HOST" },
      { chave: "dbUser", variavel: "DB_USER" },
      { chave: "dbName", variavel: "DB_NAME" }
    );
  }

  const faltando = obrigatorias
    .filter(({ chave }) => !String(env[chave] || "").trim())
    .map(({ variavel }) => variavel);

  if (faltando.length) {
    throw new Error(`Variaveis obrigatorias ausentes: ${faltando.join(", ")}`);
  }

  if (!env.dbUrl && env.dbUser !== "root" && !String(env.dbPassword || "").trim()) {
    throw new Error("Configuracao invalida: DB_PASSWORD e obrigatoria quando DB_USER nao e root.");
  }

  validarNumeroPositivo(env.porta, "PORT");
  validarNumeroPositivo(env.dbPort, "DB_PORT");
  validarNumeroPositivo(env.dbTimeoutMs, "DB_CONNECT_TIMEOUT_MS");
  validarNumeroPositivo(env.dbStatementTimeoutMs, "DB_STATEMENT_TIMEOUT_MS");
  validarNumeroPositivo(env.dbConnectionLimit, "DB_CONNECTION_LIMIT");
  validarNumeroPositivo(env.rateLimitAuthWindowMs, "RATE_LIMIT_AUTH_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitAuthMax, "RATE_LIMIT_AUTH_MAX");
  validarNumeroPositivo(env.rateLimitAdminStepUpWindowMs, "RATE_LIMIT_ADMIN_STEP_UP_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitAdminStepUpMax, "RATE_LIMIT_ADMIN_STEP_UP_MAX");
  validarNumeroPositivo(env.rateLimitInternalWindowMs, "RATE_LIMIT_INTERNAL_WINDOW_MS");
  validarNumeroPositivo(env.rateLimitInternalMax, "RATE_LIMIT_INTERNAL_MAX");
  validarNumeroPositivo(env.adminStepUpTtlMinutes, "ADMIN_STEP_UP_TTL_MINUTES");
  validarNumeroPositivo(env.adminSoftDeleteRetentionDays, "ADMIN_SOFT_DELETE_RETENTION_DAYS");
  validarNumeroPositivo(env.notificationsRetentionDays, "NOTIFICATIONS_RETENTION_DAYS");

  if (env.dbSslCaBase64) {
    try {
      Buffer.from(env.dbSslCaBase64, "base64").toString("utf8");
    } catch {
      throw new Error("Configuracao invalida: DB_SSL_CA_BASE64 deve estar em base64.");
    }
  }

  if (env.dbUrl) {
    try {
      const dbUrl = new URL(env.dbUrl);
      if (dbUrl.protocol !== "mysql:") {
        throw new Error("db_protocolo_mysql_invalido");
      }
    } catch {
      throw new Error("Configuracao invalida: MYSQL_URL deve ser URL MySQL valida.");
    }
  }

  if (emProducao()) {
    if (!env.dbUrl) {
      throw new Error("Configuracao invalida: MYSQL_URL e obrigatoria em producao.");
    }

    if (!env.dbSslEnabled) {
      throw new Error("Configuracao invalida: DB_SSL_ENABLED deve ser true em producao.");
    }

    if (!env.dbSslRejectUnauthorized) {
      throw new Error("Configuracao invalida: DB_SSL_REJECT_UNAUTHORIZED deve ser true em producao.");
    }

    validarSecretForte(env.jwtSecret, "JWT_SECRET");
    validarTextoObrigatorio(env.cronSecret, "CRON_SECRET");
    validarTextoObrigatorio(env.smtpHost, "EMAIL_HOST");
    validarTextoObrigatorio(env.smtpUser, "EMAIL_USER");
    validarTextoObrigatorio(env.smtpPass, "EMAIL_PASS");
    validarTextoObrigatorio(env.smtpFrom, "EMAIL_FROM");
    validarUrlAbsoluta(env.frontendUrl, "FRONTEND_URL");
    validarUrlAbsoluta(env.appUrl, "APP_URL");
    validarUrlAbsoluta(env.resetPasswordUrl, "RESET_PASSWORD_URL");

    if (!env.trustProxy) {
      throw new Error("Configuracao invalida: TRUST_PROXY deve ser true em producao.");
    }

    if (!env.corsOrigins.length) {
      throw new Error("Configuracao invalida: CORS_ORIGINS e obrigatoria em producao.");
    }

    for (const origem of env.corsOrigins) {
      validarUrlAbsoluta(origem, "CORS_ORIGINS");
    }
  }

  if (env.enableMobileFlow) {
    validarUrlAbsoluta(env.mobileResetPasswordUrl, "MOBILE_RESET_PASSWORD_URL", [
      "http:",
      "https:",
      "saude-bem-estar:",
      "mundofitness:",
    ]);
    validarUrlAbsoluta(env.mobileConfirmEmailUrl, "MOBILE_CONFIRM_EMAIL_URL", [
      "http:",
      "https:",
      "saude-bem-estar:",
      "mundofitness:",
    ]);
  }
}

export function resumoConexaoDb() {
  if (env.dbUrl) {
    try {
      const parsed = new URL(env.dbUrl);
      const usuario = decodeURIComponent(parsed.username || env.dbUser || "root");
      const host = parsed.hostname || env.dbHost;
      const port = parsed.port || String(env.dbPort);
      const db = String(parsed.pathname || "").replace(/^\//, "") || env.dbName;
      return `mysql (URL): ${usuario}@${host}:${port}/${db}`;
    } catch {
      return "mysql (URL): url-invalida";
    }
  }

  return `mysql (DB_*): ${env.dbUser}@${env.dbHost}:${env.dbPort}/${env.dbName}`;
}

export function emProducao() {
  return env.ambiente === "production";
}

export function isMySql() {
  return true;
}

export function usarMySql() {
  return true;
}
