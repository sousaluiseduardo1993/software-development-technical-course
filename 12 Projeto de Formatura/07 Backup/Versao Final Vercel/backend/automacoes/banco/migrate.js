import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { criarPoolScripts, formatarErroBanco, TABELAS_ESSENCIAIS } from "../compartilhado/db-utils.js";
import { emProducao, validarAmbiente } from "#app/config/env.js";

const MIGRATIONS_DIR = path.resolve("src", "database", "migrations");
const MIGRATION_PATTERN = /^(\d{3,})_([a-z0-9_-]+)\.sql$/i;

function resetSolicitado() {
  return process.argv.includes("--reset");
}

function statusSolicitado() {
  return process.argv.includes("--status");
}

function validarReset() {
  if (!resetSolicitado()) return;
  if (emProducao()) throw new Error("migrate:reset e proibido em producao.");
  if (!process.argv.includes("--confirm-reset")) {
    throw new Error("Reset nao confirmado. Execute migrate:reset com --confirm-reset.");
  }
}

function listarMigracoes() {
  if (!fs.existsSync(MIGRATIONS_DIR)) {
    throw new Error(`Diretorio de migracoes nao encontrado: ${MIGRATIONS_DIR}`);
  }

  const migrations = fs.readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isFile() && MIGRATION_PATTERN.test(entry.name))
    .map((entry) => {
      const match = entry.name.match(MIGRATION_PATTERN);
      const filePath = path.join(MIGRATIONS_DIR, entry.name);
      const sql = fs.readFileSync(filePath, "utf8");
      return {
        version: match[1],
        name: match[2],
        filename: entry.name,
        sql,
        checksum: crypto.createHash("sha256").update(sql).digest("hex"),
      };
    })
    .sort((left, right) => left.version.localeCompare(right.version));

  if (!migrations.length) throw new Error("Nenhuma migracao numerada foi encontrada.");
  const versions = new Set();
  for (const migration of migrations) {
    if (versions.has(migration.version)) {
      throw new Error(`Versao de migracao duplicada: ${migration.version}.`);
    }
    versions.add(migration.version);
  }
  return migrations;
}

async function criarTabelaHistorico(connOuPool) {
  await connOuPool.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       version VARCHAR(32) PRIMARY KEY,
       name VARCHAR(160) NOT NULL,
       checksum CHAR(64) NOT NULL,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
     )`
  );
}

async function resetPostgres(connection) {
  const tables = [...TABELAS_ESSENCIAIS, "schema_migrations"]
    .reverse()
    .map((name) => `"${name}"`)
    .join(", ");
  await connection.query(`DROP TABLE IF EXISTS ${tables} CASCADE`);
  await connection.query("DROP FUNCTION IF EXISTS sbe_set_atualizado_em() CASCADE");
}

async function obterAplicadas(pool) {
  const [rows] = await pool.query(
    "SELECT version, name, checksum, applied_at FROM schema_migrations ORDER BY version"
  );
  return new Map(rows.map((row) => [String(row.version), row]));
}

async function run() {
  validarAmbiente();
  validarReset();
  const migrations = listarMigracoes();
  const pool = criarPoolScripts();

  try {
    if (resetSolicitado()) {
      await pool.transaction(resetPostgres);
    }
    await criarTabelaHistorico(pool);
    const applied = await obterAplicadas(pool);

    if (statusSolicitado()) {
      const drift = [];
      for (const migration of migrations) {
        const previous = applied.get(migration.version);
        const status = !previous
          ? "pendente"
          : String(previous.checksum) === migration.checksum
            ? "aplicada"
            : "drift";
        console.log(`${status} ${migration.filename}`);
        if (status === "drift") drift.push(migration.filename);
      }
      if (drift.length) {
        throw new Error(`Checksum divergente em migracao aplicada: ${drift.join(", ")}.`);
      }
      return;
    }

    for (const migration of migrations) {
      const previous = applied.get(migration.version);
      if (previous) {
        if (String(previous.checksum) !== migration.checksum) {
          throw new Error(`Checksum divergente na migracao ja aplicada ${migration.filename}.`);
        }
        continue;
      }

      await pool.transaction(async (connection) => {
        await connection.query(migration.sql);
        await connection.query(
          `INSERT INTO schema_migrations (version, name, checksum)
           VALUES ($1, $2, $3)`,
          [migration.version, migration.name, migration.checksum]
        );
      });
      console.log(`Migracao aplicada: ${migration.filename}`);
    }
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  console.error("Falha ao aplicar migracoes:", error?.code ? formatarErroBanco(error) : error?.message || error);
  process.exitCode = 1;
});
