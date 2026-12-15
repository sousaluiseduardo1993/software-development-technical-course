export const TABELAS_ESSENCIAIS = Object.freeze([
  "usuarios",
  "tokens_redefinicao_senha",
  "tokens_confirmacao_email",
  "sessoes_usuario",
  "auditoria_login",
  "auditoria_admin",
  "admin_step_up_tokens",
  "habitos",
  "treinos",
  "refeicoes",
  "hidratacao_diaria",
  "hidratacao_logs",
  "agenda_eventos",
  "notificacoes",
  "conta_planos",
  "conta_preferencias_notificacao",
  "cobranca_perfis",
  "cobranca_faturas",
  "auth_refresh_tokens",
  "rate_limit_buckets",
]);

export const LATEST_SCHEMA_MIGRATION = "005";
export const REQUIRED_SCHEMA_MIGRATION_COUNT = 5;

export class SchemaNotReadyError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = "SchemaNotReadyError";
    this.details = details;
  }
}

export async function obterEstadoSchema(connOuPool) {
  const [tables] = await connOuPool.query(
    `SELECT table_name
       FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND table_name = ANY($1::text[])`,
    [[...TABELAS_ESSENCIAIS, "schema_migrations"]]
  );
  const found = new Set(tables.map((row) => String(row.table_name || "")));
  const missing = TABELAS_ESSENCIAIS.filter((table) => !found.has(table));

  let migration = null;
  if (found.has("schema_migrations")) {
    const [rows] = await connOuPool.query(
      `SELECT COUNT(*) AS total, MAX(version) AS latest_version
         FROM schema_migrations`
    );
    migration = {
      total: Number(rows[0]?.total || 0),
      latestVersion: rows[0]?.latest_version || null,
    };
  }

  return { missing, migration };
}

export async function validarSchemaPronto(connOuPool) {
  const state = await obterEstadoSchema(connOuPool);
  const migrationIncomplete =
    !state.migration
    || state.migration.total < REQUIRED_SCHEMA_MIGRATION_COUNT
    || String(state.migration.latestVersion || "") !== LATEST_SCHEMA_MIGRATION;
  if (state.missing.length || migrationIncomplete) {
    throw new SchemaNotReadyError("Schema do banco incompleto ou sem historico de migracoes.", state);
  }
  return state;
}
