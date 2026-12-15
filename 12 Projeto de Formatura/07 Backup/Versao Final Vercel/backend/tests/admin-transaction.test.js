import assert from "node:assert/strict";
import test from "node:test";
import { criarAdminRepositorio } from "../src/features/admin/repositories/admin.repository.js";

function criarExecutor({ targetRole = "user", adminIds = [1, 3] } = {}) {
  const sqlExecutado = [];
  const pool = {
    async query(sql) {
      sqlExecutado.push(String(sql));
      if (String(sql).includes("SELECT id, role, status_conta")) {
        return [[{ id: 2, role: targetRole, status_conta: "active" }]];
      }
      if (String(sql).includes("SELECT id FROM usuarios WHERE role = 'admin'")) {
        return [adminIds.map((id) => ({ id }))];
      }
      return [{ affectedRows: 1, rows: [] }];
    },
  };
  return { pool, sqlExecutado };
}

test("alteracao protegida de papel usa o executor transacional sem transacao aninhada", async () => {
  const { pool, sqlExecutado } = criarExecutor();
  const repository = criarAdminRepositorio({ pool });

  const result = await repository.atualizarPapelUsuarioProtegido(1, 2, "admin");

  assert.deepEqual(result, { codigo: "OK", afetados: 1 });
  assert.equal(sqlExecutado.some((sql) => sql.includes("FOR UPDATE")), true);
  assert.equal(sqlExecutado.some((sql) => sql.includes("UPDATE sessoes_usuario")), true);
  assert.equal(sqlExecutado.some((sql) => sql.includes("UPDATE auth_refresh_tokens")), true);
});

test("regra do ultimo admin interrompe a mutacao dentro do mesmo lock", async () => {
  const { pool, sqlExecutado } = criarExecutor({ targetRole: "admin", adminIds: [2] });
  const repository = criarAdminRepositorio({ pool });

  const result = await repository.atualizarPapelUsuarioProtegido(1, 2, "user");

  assert.deepEqual(result, { codigo: "ULTIMO_ADMIN", afetados: 0 });
  assert.equal(sqlExecutado.some((sql) => sql.startsWith("UPDATE usuarios")), false);
  assert.equal(sqlExecutado.some((sql) => sql.includes("UPDATE auth_refresh_tokens")), false);
});
