import assert from "node:assert/strict";
import test from "node:test";
import { criarJobRetencaoSeguranca } from "../src/services/jobs/security-retention.job.js";

test("retencao de seguranca executa todas as limpezas em uma unica transacao", async () => {
  const statements = [];
  let transactionCount = 0;
  const pool = {
    async transaction(work) {
      transactionCount += 1;
      return work({
        async query(sql) {
          statements.push(String(sql));
          if (String(sql).includes("pg_try_advisory_xact_lock")) return [[{ locked: true }]];
          return [{ affectedRows: 1 }];
        },
      });
    },
  };
  const job = criarJobRetencaoSeguranca({ pool, logger: { error() {} } });

  const result = await job.executar();

  assert.equal(transactionCount, 1);
  assert.equal(result.bloqueado, false);
  assert.equal(result.refresh_tokens_removidos, 2);
  assert.equal(statements.some((sql) => sql.includes("rate_limit_buckets")), true);
  assert.equal(statements.some((sql) => sql.includes("auditoria_login")), true);
  assert.equal(statements.some((sql) => sql.includes("admin_step_up_tokens")), true);
});
