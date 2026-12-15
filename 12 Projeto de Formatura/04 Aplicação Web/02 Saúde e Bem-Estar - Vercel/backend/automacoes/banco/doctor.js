import { validarAmbiente, resumoConexaoDb } from "#app/config/env.js";
import {
  criarPoolScripts,
  formatarErroBanco,
  validarConexaoDb,
  validarSchemaEssencial,
} from "../compartilhado/db-utils.js";

async function run() {
  validarAmbiente();
  console.log(`[doctor] Verificando ambiente e DB: ${resumoConexaoDb()}`);

  const pool = criarPoolScripts();
  try {
    await validarConexaoDb(pool);
    await validarSchemaEssencial(pool);
  } finally {
    await pool.end();
  }

  console.log("[doctor] OK: ambiente valido, conexao com banco ativa e schema essencial presente.");
}

run().catch((erro) => {
  if (erro?.code || erro?.errno) {
    console.error("[doctor] Falha:", formatarErroBanco(erro));
  } else {
    console.error("[doctor] Falha:", erro?.message || erro);
  }
  process.exitCode = 1;
});
