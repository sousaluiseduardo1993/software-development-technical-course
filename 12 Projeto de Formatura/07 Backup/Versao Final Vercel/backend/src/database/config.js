import { env } from "#app/config/env.js";
import { criarPoolPostgres } from "#database/postgres-adapter.js";

function obterSsl() {
  if (!env.dbSslEnabled) return undefined;

  const ssl = { rejectUnauthorized: env.dbSslRejectUnauthorized };
  if (env.dbSslCaBase64) {
    ssl.ca = Buffer.from(env.dbSslCaBase64, "base64").toString("utf8");
  }
  return ssl;
}

export function obterConfigPostgres() {
  return {
    connectionString: env.databaseUrl,
    max: env.dbConnectionLimit,
    connectionTimeoutMillis: env.dbTimeoutMs,
    idleTimeoutMillis: env.dbIdleTimeoutMs,
    statement_timeout: env.dbStatementTimeoutMs,
    application_name: "saude-bem-estar-api",
    ssl: obterSsl(),
  };
}

export function obterConfigBancoAtivo() {
  return obterConfigPostgres();
}

export function criarPoolBanco() {
  return criarPoolPostgres(obterConfigPostgres());
}
