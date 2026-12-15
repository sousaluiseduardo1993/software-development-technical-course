import pg from "pg";
import { emProducao, env } from "#app/config/env.js";

const { Client } = pg;
const HOSTS_LOCAIS = new Set(["localhost", "127.0.0.1", "::1"]);

function validarIdentificador(nome) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(nome)) {
    throw new Error("Nome de banco local invalido em DATABASE_URL.");
  }
  return nome;
}

function obterUrls() {
  if (!env.databaseUrl) throw new Error("DATABASE_URL e obrigatoria para setup local.");
  const destino = new URL(env.databaseUrl);
  if (!HOSTS_LOCAIS.has(destino.hostname)) {
    throw new Error("setup:db so pode criar banco em localhost.");
  }
  const database = validarIdentificador(destino.pathname.replace(/^\//, ""));
  const admin = new URL(destino);
  admin.pathname = "/postgres";
  return { database, adminUrl: admin.toString() };
}

async function run() {
  if (emProducao()) throw new Error("setup:db nao pode ser executado em producao.");
  const { database, adminUrl } = obterUrls();
  const client = new Client({ connectionString: adminUrl, connectionTimeoutMillis: env.dbTimeoutMs });
  await client.connect();
  try {
    const existente = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
    if (!existente.rowCount) await client.query(`CREATE DATABASE "${database}"`);
  } finally {
    await client.end();
  }
  console.log(`[setup:db] Banco Postgres local pronto: ${database}.`);
}

run().catch((error) => {
  console.error("[setup:db] Falha:", error?.message || error);
  process.exitCode = 1;
});
