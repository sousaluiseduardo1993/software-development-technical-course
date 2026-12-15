import mysql from "mysql2/promise";
import { emProducao, env, resumoConexaoDb } from "#app/config/env.js";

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

function obterNomeBancoAtivo() {
  return String(env.dbName || "").trim();
}

function escaparIdentificadorMySql(identificador) {
  return mysql.escapeId(String(identificador || ""));
}

function usuarioSpec(usuario, host) {
  return `${mysql.escape(String(usuario || ""))}@${mysql.escape(String(host || ""))}`;
}

function obterHostsUsuarioApp() {
  const dbHost = String(env.dbHost || "").trim();
  const hosts = ["localhost", "127.0.0.1"];

  if (dbHost && !["localhost", "127.0.0.1", "::1"].includes(dbHost)) {
    hosts.push("%");
  }

  return [...new Set(hosts)];
}

function obterConfigAdmin() {
  return {
    host: process.env.DB_ADMIN_HOST || env.dbHost,
    port: Number(process.env.DB_ADMIN_PORT || env.dbPort),
    user: process.env.DB_ADMIN_USER || "root",
    password: process.env.DB_ADMIN_PASSWORD ?? "",
    connectTimeout: env.dbTimeoutMs,
    ssl: obterSsl(),
  };
}

function validarSetupLocal(adminConfig) {
  if (emProducao()) {
    throw new Error("setup local de banco nao deve ser executado em producao.");
  }

  if (env.dbUrl) {
    throw new Error("setup local usa DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME; remova MYSQL_URL para usar este fluxo.");
  }

  if (!obterNomeBancoAtivo()) {
    throw new Error("DB_NAME deve estar configurado para criar o banco local.");
  }

  if (!String(env.dbUser || "").trim()) {
    throw new Error("DB_USER deve estar configurado para criar o usuario local.");
  }

  if (env.dbUser === adminConfig.user) {
    throw new Error("DB_USER deve ser diferente de DB_ADMIN_USER/root no setup local.");
  }

  if (!String(env.dbPassword || "").trim()) {
    throw new Error("DB_PASSWORD nao pode ficar vazio para o usuario de aplicacao local.");
  }
}

async function criarBancoEUsuario(adminConnection) {
  const dbName = obterNomeBancoAtivo();
  const dbIdent = escaparIdentificadorMySql(dbName);
  const senha = mysql.escape(env.dbPassword);

  await adminConnection.query(`CREATE DATABASE IF NOT EXISTS ${dbIdent} DEFAULT CHARACTER SET utf8mb4`);

  for (const host of obterHostsUsuarioApp()) {
    const usuario = usuarioSpec(env.dbUser, host);
    await adminConnection.query(`CREATE USER IF NOT EXISTS ${usuario} IDENTIFIED BY ${senha}`);
    await adminConnection.query(`ALTER USER ${usuario} IDENTIFIED BY ${senha}`);
    await adminConnection.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES ON ${dbIdent}.* TO ${usuario}`
    );
  }

  await adminConnection.query("FLUSH PRIVILEGES");
}

async function validarUsuarioAplicacao() {
  const connection = await mysql.createConnection({
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    database: env.dbName,
    connectTimeout: env.dbTimeoutMs,
    ssl: obterSsl(),
  });

  try {
    await connection.query("SELECT 1 AS ok");
  } finally {
    await connection.end();
  }
}

async function run() {
  const adminConfig = obterConfigAdmin();
  validarSetupLocal(adminConfig);

  const adminConnection = await mysql.createConnection(adminConfig);
  try {
    await criarBancoEUsuario(adminConnection);
  } finally {
    await adminConnection.end();
  }

  await validarUsuarioAplicacao();
  console.log(`[setup:db] Banco e usuario local prontos: ${resumoConexaoDb()}`);
}

run().catch((erro) => {
  console.error("[setup:db] Falha:", erro?.message || erro);
  process.exitCode = 1;
});
