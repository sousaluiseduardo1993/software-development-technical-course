import { criarPoolScripts, formatarErroBanco } from "../compartilhado/db-utils.js";
import { emailValido, normalizarEmail } from "#shared/validation/email-validation.js";
import { hashPassword, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "#shared/security/password.js";

const QUOTA_PADRAO = JSON.stringify({ habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 });
const USO_PADRAO = JSON.stringify({ habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });
const CANAIS_PADRAO = JSON.stringify({ push: true, email: true, sms: false });
const CATEGORIAS_PADRAO = JSON.stringify({
  habitos: true,
  refeicoes: true,
  treinos: true,
  agenda: true,
  cobranca: true,
  produto: true,
});

function obterConfiguracao() {
  const email = normalizarEmail(process.env.ADMIN_EMAIL || "");
  const password = String(process.env.ADMIN_INITIAL_PASSWORD || "");
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL e obrigatoria.");
  if (!emailValido(email)) throw new Error("ADMIN_EMAIL deve conter um e-mail valido.");
  if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
    throw new Error(
      `ADMIN_INITIAL_PASSWORD deve ter entre ${PASSWORD_MIN_LENGTH} e ${PASSWORD_MAX_LENGTH} caracteres.`
    );
  }
  return {
    email,
    password,
    resetExistingPassword: process.argv.includes("--reset-existing-password"),
  };
}

async function garantirDefaults(connection, usuarioId) {
  await connection.query(
    `INSERT INTO conta_planos (usuario_id, nivel, ciclo, status, quota_json, uso_json)
     VALUES ($1, 'free', 'monthly', 'active', $2::jsonb, $3::jsonb)
     ON CONFLICT (usuario_id) DO NOTHING`,
    [usuarioId, QUOTA_PADRAO, USO_PADRAO]
  );
  await connection.query(
    `INSERT INTO conta_preferencias_notificacao (usuario_id, canais_json, categorias_json, frequencia)
     VALUES ($1, $2::jsonb, $3::jsonb, 'instant') ON CONFLICT (usuario_id) DO NOTHING`,
    [usuarioId, CANAIS_PADRAO, CATEGORIAS_PADRAO]
  );
  await connection.query(
    "INSERT INTO cobranca_perfis (usuario_id) VALUES ($1) ON CONFLICT (usuario_id) DO NOTHING",
    [usuarioId]
  );
}

async function run() {
  const config = obterConfiguracao();
  const pool = criarPoolScripts();
  let action = "unchanged";
  try {
    await pool.transaction(async (connection) => {
      const [rows] = await connection.query(
        "SELECT id, role, status_conta FROM usuarios WHERE email = $1 FOR UPDATE",
        [config.email]
      );
      let usuarioId;

      if (!rows[0]) {
        const senhaHash = await hashPassword(config.password);
        const [result] = await connection.query(
          `INSERT INTO usuarios (nome, email, role, status_conta, senha_hash)
           VALUES ('Administrador Principal', $1, 'admin', 'active', $2) RETURNING id`,
          [config.email, senhaHash]
        );
        usuarioId = Number(result.insertId);
        action = "created";
      } else {
        const statusConta = String(rows[0].status_conta || "active").trim().toLowerCase();
        if (statusConta !== "active") {
          throw new Error(
            `O usuario existente esta com status '${statusConta}' e nao pode ser promovido silenciosamente. ` +
              "Restaure a conta de forma administrativa ou use outro ADMIN_EMAIL."
          );
        }

        usuarioId = Number(rows[0].id);
        const precisaPromover = String(rows[0].role || "user") !== "admin";
        const senhaHash = config.resetExistingPassword ? await hashPassword(config.password) : null;
        if (precisaPromover || senhaHash) {
          await connection.query(
            `UPDATE usuarios
             SET role = 'admin', senha_hash = COALESCE($1, senha_hash), token_versao = token_versao + 1
             WHERE id = $2`,
            [senhaHash, usuarioId]
          );
          await connection.query(
            `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'seed_admin'
             WHERE usuario_id = $1 AND revogada_em IS NULL`,
            [usuarioId]
          );
          action = senhaHash ? "promoted_and_password_reset" : "promoted";
        }
      }

      await garantirDefaults(connection, usuarioId);
    });
  } finally {
    await pool.end();
  }
  console.log(`[seed:admin] Concluido para ${config.email}. Acao: ${action}.`);
}

run().catch((error) => {
  console.error("[seed:admin] Falha:", error?.code ? formatarErroBanco(error) : error?.message || error);
  process.exitCode = 1;
});
