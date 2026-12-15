import { env, resumoConexaoDb } from "#app/config/env.js";
import mysql from "mysql2/promise";
import { criarPoolBanco } from "#database/config.js";

export const TABELAS_ESSENCIAIS = [
  "usuarios",
  "tokens_redefinicao_senha",
  "tokens_confirmacao_email",
  "sessoes_usuario",
  "auditoria_login",
  "auditoria_admin",
  "admin_step_up_tokens",
  "habitos",
  "treinos",
  "refeicoes",
  "hidratacao_diaria",
  "hidratacao_logs",
  "agenda_eventos",
  "notificacoes",
  "conta_planos",
  "conta_preferencias_notificacao",
  "conta_seguranca",
  "cobranca_perfis",
  "cobranca_faturas",
];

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
  if (env.dbUrl) {
    const parsed = new URL(env.dbUrl);
    return String(parsed.pathname || "").replace(/^\//, "").trim() || env.dbName;
  }

  return String(env.dbName || "").trim();
}

function obterConfigBootstrap() {
  if (env.dbUrl) {
    const parsed = new URL(env.dbUrl);
    return {
      host: parsed.hostname || env.dbHost,
      port: Number(parsed.port || env.dbPort),
      user: decodeURIComponent(parsed.username || env.dbUser),
      password: decodeURIComponent(parsed.password || env.dbPassword || ""),
      connectTimeout: env.dbTimeoutMs,
      ssl: obterSsl(),
    };
  }

  return {
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    password: env.dbPassword,
    connectTimeout: env.dbTimeoutMs,
    ssl: obterSsl(),
  };
}

function escaparIdentificadorMySql(identificador) {
  return `\`${String(identificador || "").replace(/`/g, "``")}\``;
}

export function criarPoolScripts() {
  return criarPoolBanco();
}

export function obterConfigDb() {
  return {
    client: "mysql",
    connectionString: env.dbUrl || "",
    host: env.dbHost,
    port: env.dbPort,
    user: env.dbUser,
    database: env.dbName,
  };
}

export function formatarErroBanco(erro, contexto = {}) {
  const codigoRaw = erro?.code || erro?.errno || "ERRO_DESCONHECIDO";
  const codigo = String(codigoRaw);
  let dbName = contexto.dbName || env.dbName || "mundofitnessdb";
  let host = env.dbHost || "localhost";
  let port = String(env.dbPort || "3306");
  let usuario = env.dbUser || "root";

  if (env.dbUrl) {
    try {
      const parsed = new URL(env.dbUrl);
      host = parsed.hostname || host;
      port = parsed.port || port;
      usuario = decodeURIComponent(parsed.username || usuario);
      dbName = String(parsed.pathname || "").replace(/^\//, "") || dbName;
    } catch {
      // noop
    }
  }

  if (codigo === "ER_ACCESS_DENIED_ERROR" || Number(codigoRaw) === 1045) {
    const dicaLocal = env.ambiente === "production" ? "" : " Em desenvolvimento local, rode: npm run prepare:db.";
    return [
      `Acesso negado ao MySQL (${codigo}).`,
      "Revise usuario/senha da conexao no backend/.env.",
      `Conexao atual: ${usuario}@${host}:${port}, DB=${dbName}.${dicaLocal}`,
    ].join(" ");
  }

  if (codigo === "ER_BAD_DB_ERROR" || Number(codigoRaw) === 1049) {
    return [
      `Banco '${dbName}' nao encontrado (${codigo}).`,
      "Verifique se o banco foi criado e se DB_NAME/MYSQL_URL esta correto.",
    ].join(" ");
  }

  if (codigo === "ECONNREFUSED") {
    return [
      `Conexao recusada pelo banco (${codigo}).`,
      `Verifique conectividade para ${host}:${port}.`,
    ].join(" ");
  }

  if (codigo === "ETIMEDOUT" || codigo === "PROTOCOL_SEQUENCE_TIMEOUT") {
    return [
      `Tempo de conexao com banco excedido (${codigo}).`,
      `Revise host/porta e conectividade de rede para ${host}:${port}.`,
    ].join(" ");
  }

  if (codigo === "ER_CON_COUNT_ERROR" || Number(codigoRaw) === 1040) {
    return "Limite de conexoes do banco excedido. Reduza pool ou aumente limite.";
  }

  const mensagemOriginal = erro?.message ? `Mensagem original: ${erro.message}` : "";
  return `Falha de banco (${codigo}). ${mensagemOriginal}`.trim();
}

export async function garantirDatabaseExiste() {
  const dbName = obterNomeBancoAtivo();
  if (!dbName) {
    throw new Error("DB_NAME ou database da MYSQL_URL deve estar configurado para bootstrap.");
  }

  const connection = await mysql.createConnection(obterConfigBootstrap());
  try {
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${escaparIdentificadorMySql(dbName)}`);
  } finally {
    await connection.end();
  }
}

export function placeholders(lista = []) {
  const valores = Array.isArray(lista) ? lista : [];
  if (!valores.length) {
    return { sql: "(NULL)", values: [] };
  }

  return {
    sql: `(${valores.map(() => "?").join(", ")})`,
    values: valores,
  };
}

export async function validarConexaoDb(connOuPool) {
  await connOuPool.query("SELECT 1 AS ok");
}

export async function validarSchemaEssencial(connOuPool) {
  const lista = placeholders(TABELAS_ESSENCIAIS);

  const [rows] = await connOuPool.query(
    `SELECT COUNT(*) AS total
       FROM information_schema.tables
      WHERE table_schema = DATABASE()
        AND table_name IN ${lista.sql}`,
    lista.values
  );

  const total = Number(rows?.[0]?.total || 0);
  if (total !== TABELAS_ESSENCIAIS.length) {
    throw new Error(
      `Schema incompleto: ${total}/${TABELAS_ESSENCIAIS.length} tabelas essenciais encontradas em ${resumoConexaoDb()}.`
    );
  }
}
