import fs from "fs";
import path from "path";
import {
  criarPoolScripts,
  formatarErroBanco,
  garantirDatabaseExiste,
} from "../compartilhado/db-utils.js";
import { validarAmbiente } from "#app/config/env.js";

const RESET_FLAG = "--reset";
const SCHEMA_PATH = path.resolve("src", "database", "migrations", "schema.sql");

function parseSqlStatements(sql) {
  return String(sql || "")
    .split(/;\s*(?:\r?\n|$)/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function sanitizarSchemaMySql(sql) {
  const statements = parseSqlStatements(sql);
  return statements.filter((statement) => {
    if (/^DROP\s+DATABASE\b/i.test(statement)) return false;
    if (/^CREATE\s+DATABASE\b/i.test(statement)) return false;
    if (/^USE\s+/i.test(statement)) return false;
    return true;
  });
}

async function executarBatch(pool, statements) {
  for (const statement of statements) {
    await pool.query(statement);
  }
}

async function resetMySql(pool) {
  await pool.query("SET FOREIGN_KEY_CHECKS = 0");
  try {
    const [tables] = await pool.query(
      `SELECT table_name
         FROM information_schema.tables
        WHERE table_schema = DATABASE()
          AND table_type = 'BASE TABLE'`
    );

    const tableNames = (tables || [])
      .map((row) => String(row?.table_name || row?.TABLE_NAME || "").trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    for (const tableName of tableNames) {
      await pool.query(`DROP TABLE IF EXISTS \`${tableName.replace(/`/g, "``")}\``);
    }
  } finally {
    await pool.query("SET FOREIGN_KEY_CHECKS = 1");
  }
}

async function run() {
  validarAmbiente();

  const reset = process.argv.includes(RESET_FLAG);

  if (!fs.existsSync(SCHEMA_PATH)) {
    throw new Error(`Schema nao encontrado em: ${SCHEMA_PATH}`);
  }

  const sql = fs.readFileSync(SCHEMA_PATH, "utf8");
  const statements = sanitizarSchemaMySql(sql);

  await garantirDatabaseExiste();

  const pool = criarPoolScripts();
  try {
    if (reset) {
      await resetMySql(pool);
      await executarBatch(pool, statements);
      console.log("Schema resetado com sucesso (MySQL). ");
      return;
    }

    await executarBatch(pool, statements);
    console.log("Schema aplicado em modo seguro (MySQL).");
    console.log("Para reset completo use: npm run migrate:reset");
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha ao aplicar schema:", formatarErroBanco(err));
  } else {
    console.error("Falha ao aplicar schema:", err?.message || err);
  }
  process.exitCode = 1;
});
