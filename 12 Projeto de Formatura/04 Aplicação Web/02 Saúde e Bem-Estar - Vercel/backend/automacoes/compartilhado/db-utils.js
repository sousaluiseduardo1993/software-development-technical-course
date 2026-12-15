import { env, resumoConexaoDb } from "#app/config/env.js";
import { criarPoolBanco } from "#database/config.js";
import { TABELAS_ESSENCIAIS, validarSchemaPronto } from "#database/schema-contract.js";

export { TABELAS_ESSENCIAIS };

export function criarPoolScripts() {
  return criarPoolBanco();
}

export function obterConfigDb() {
  const parsed = new URL(env.databaseUrl);
  return {
    client: "postgres",
    connectionString: env.databaseUrl,
    host: parsed.hostname,
    port: Number(parsed.port || 5432),
    user: decodeURIComponent(parsed.username || ""),
    database: parsed.pathname.replace(/^\//, ""),
  };
}

export function formatarErroBanco(erro) {
  const codigo = String(erro?.code || "ERRO_DESCONHECIDO");
  const mensagens = {
    "28P01": "Autenticacao do Postgres recusada. Revise usuario e senha em DATABASE_URL.",
    "3D000": "Banco Postgres nao encontrado. Revise o nome em DATABASE_URL.",
    "53300": "Limite de conexoes do Postgres excedido. Reduza DB_CONNECTION_LIMIT ou use URL pooled.",
    "57P01": "Conexao Postgres encerrada pelo servidor.",
    ECONNREFUSED: "Conexao recusada. Verifique host, porta e disponibilidade do Postgres.",
    ENOTFOUND: "Host do Postgres nao encontrado. Revise DATABASE_URL.",
    ETIMEDOUT: "Tempo de conexao com Postgres excedido.",
  };
  const orientacao = mensagens[codigo];
  if (orientacao) return `${orientacao} Conexao: ${resumoConexaoDb()}`;
  return `Falha de banco (${codigo}). ${erro?.message || ""}`.trim();
}

export function placeholders(lista = [], inicio = 1) {
  const valores = Array.isArray(lista) ? lista : [];
  if (!valores.length) return { sql: "(NULL)", values: [] };
  return {
    sql: `(${valores.map((_, index) => `$${inicio + index}`).join(", ")})`,
    values: valores,
  };
}

export async function validarConexaoDb(connOuPool) {
  await connOuPool.query("SELECT 1 AS ok");
}

export async function validarSchemaEssencial(connOuPool) {
  await validarSchemaPronto(connOuPool);
}
