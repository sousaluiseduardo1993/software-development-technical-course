CREATE INDEX IF NOT EXISTS idx_auth_refresh_expiracao
  ON auth_refresh_tokens (expira_em);

CREATE INDEX IF NOT EXISTS idx_auth_refresh_revogacao
  ON auth_refresh_tokens (revogado_em)
  WHERE revogado_em IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_sessoes_revogacao
  ON sessoes_usuario (revogada_em)
  WHERE revogada_em IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_auditoria_login_data
  ON auditoria_login (data_login);

