import { env } from "#app/config/env.js";
import { criarPoolMySql } from "#database/mysql-adapter.js";

function obterSsl() {
  if (!env.dbSslEnabled) return undefined;

  const ssl = {
    rejectUnauthorized: env.dbSslRejectUnauthorized,
  };

  if (env.dbSslCaBase64) {
    ssl.ca = Buffer.from(env.dbSslCaBase64, "base64").toString("utf8");
  }

  return ssl;
}

export function obterConfigMySql() {
  const url = env.mysqlUrl || env.dbUrl || "";

  const base = {
    waitForConnections: true,
    connectionLimit: env.dbConnectionLimit,
    connectTimeout: env.dbTimeoutMs,
    ssl: obterSsl(),
  };

  if (url) {
    return {
      ...base,
      uri: url,
    };
  }

  return {
    ...base,
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    database: env.dbName,
  };
}

export function obterConfigBancoAtivo() {
  return obterConfigMySql();
}

export function criarPoolBanco() {
  return criarPoolMySql(obterConfigMySql());
}
