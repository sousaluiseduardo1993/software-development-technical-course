import { criarPoolScripts, formatarErroBanco } from "../compartilhado/db-utils.js";

async function run() {
  const pool = criarPoolScripts();

  try {
    const [rows] = await pool.query("SELECT COUNT(*) AS total FROM usuarios");
    console.log(`Seed check OK. Usuarios atuais: ${rows[0]?.total || 0}`);
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no seed:", formatarErroBanco(err));
  } else {
    console.error("Falha no seed:", err?.message || err);
  }
  process.exitCode = 1;
});
