import { criarPoolScripts, formatarErroBanco } from "../compartilhado/db-utils.js";
import { emailValido, normalizarEmail } from "#shared/validation/email-validation.js";

function obterArgEmail() {
  const cliArg = process.argv.find((arg) => String(arg || "").startsWith("--email="));
  if (cliArg) return cliArg.split("=")[1] || "";
  return process.env.ADMIN_EMAIL || "";
}

async function run() {
  const email = normalizarEmail(obterArgEmail());
  if (!emailValido(email)) {
    throw new Error("Informe um e-mail valido via --email=<email> ou ADMIN_EMAIL.");
  }

  const pool = criarPoolScripts();
  try {
    const [rows] = await pool.query(
      `SELECT id, nome, email, role
       FROM usuarios
       WHERE email = ?
       LIMIT 1`,
      [email]
    );
    const usuario = rows[0] || null;
    if (!usuario) {
      throw new Error(`Usuario nao encontrado para promover: ${email}`);
    }

    const roleAtual = String(usuario.role || "user").toLowerCase();
    if (roleAtual === "admin") {
      console.log(`[admin:promote] Usuario ja e admin: ${usuario.email}`);
      return;
    }

    await pool.query(
      `UPDATE usuarios
       SET role = 'admin', token_versao = token_versao + 1
       WHERE id = ?`,
      [usuario.id]
    );

    console.log(`[admin:promote] Usuario promovido para admin com sucesso: ${usuario.email}`);
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("[admin:promote] Falha:", formatarErroBanco(err));
  } else {
    console.error("[admin:promote] Falha:", err?.message || err);
  }
  process.exitCode = 1;
});
