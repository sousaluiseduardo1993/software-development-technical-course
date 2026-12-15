import assert from "node:assert/strict";
import test from "node:test";
import {
  LATEST_SCHEMA_MIGRATION,
  REQUIRED_SCHEMA_MIGRATION_COUNT,
  SchemaNotReadyError,
  TABELAS_ESSENCIAIS,
  validarSchemaPronto,
} from "../src/database/schema-contract.js";

function fakeDatabase({ tables = TABELAS_ESSENCIAIS, total = REQUIRED_SCHEMA_MIGRATION_COUNT, latest = LATEST_SCHEMA_MIGRATION } = {}) {
  return {
    async query(sql) {
      if (sql.includes("information_schema.tables")) {
        return [[...tables, "schema_migrations"].map((table_name) => ({ table_name }))];
      }
      if (sql.includes("FROM schema_migrations")) {
        return [[{ total: String(total), latest_version: latest }]];
      }
      throw new Error(`Consulta inesperada no teste: ${sql}`);
    },
  };
}

test("readiness accepts the complete schema at the latest migration", async () => {
  const state = await validarSchemaPronto(fakeDatabase());
  assert.deepEqual(state.missing, []);
  assert.equal(state.migration.latestVersion, LATEST_SCHEMA_MIGRATION);
});

test("readiness rejects missing tables and outdated migration history", async () => {
  await assert.rejects(
    validarSchemaPronto(fakeDatabase({ tables: TABELAS_ESSENCIAIS.slice(1) })),
    SchemaNotReadyError
  );
  await assert.rejects(
    validarSchemaPronto(fakeDatabase({ total: 2, latest: "002" })),
    SchemaNotReadyError
  );
});
