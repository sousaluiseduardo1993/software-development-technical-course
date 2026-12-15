function positiveInteger(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function criarJobRetencaoSeguranca({
  pool,
  logger,
  revokedSessionRetentionDays = 30,
  loginAuditRetentionDays = 90,
  rateLimitRetentionHours = 24,
}) {
  const sessionDays = positiveInteger(revokedSessionRetentionDays, 30);
  const loginDays = positiveInteger(loginAuditRetentionDays, 90);
  const rateHours = positiveInteger(rateLimitRetentionHours, 24);

  return {
    async executar() {
      try {
        return await pool.transaction(async (connection) => {
          const [lockRows] = await connection.query(
            "SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked",
            ["sbe_security_retention_lock"]
          );
          if (!lockRows?.[0]?.locked) return { bloqueado: true };

          const [refreshRevogados] = await connection.query(
            `DELETE FROM auth_refresh_tokens rt
              USING sessoes_usuario su
             WHERE su.usuario_id = rt.usuario_id
               AND su.jti = rt.session_jti
               AND su.revogada_em IS NOT NULL
               AND su.revogada_em < NOW() - ($1::integer * INTERVAL '1 day')`,
            [sessionDays]
          );
          const [refreshExpirados] = await connection.query(
            `DELETE FROM auth_refresh_tokens
             WHERE expira_em < NOW()
                OR (revogado_em IS NOT NULL
                    AND revogado_em < NOW() - ($1::integer * INTERVAL '1 day'))`,
            [sessionDays]
          );
          const [sessoes] = await connection.query(
            `DELETE FROM sessoes_usuario
             WHERE revogada_em IS NOT NULL
               AND revogada_em < NOW() - ($1::integer * INTERVAL '1 day')`,
            [sessionDays]
          );
          const [logins] = await connection.query(
            `DELETE FROM auditoria_login
             WHERE data_login < NOW() - ($1::integer * INTERVAL '1 day')`,
            [loginDays]
          );
          const [stepUp] = await connection.query(
            "DELETE FROM admin_step_up_tokens WHERE expira_em < NOW() OR revogado_em IS NOT NULL"
          );
          const [rateLimits] = await connection.query(
            `DELETE FROM rate_limit_buckets
             WHERE janela_expira_em < NOW() - ($1::integer * INTERVAL '1 hour')`,
            [rateHours]
          );
          const [passwordTokens] = await connection.query(
            "DELETE FROM tokens_redefinicao_senha WHERE expira_em < NOW() OR usado = TRUE"
          );
          const [emailTokens] = await connection.query(
            "DELETE FROM tokens_confirmacao_email WHERE expira_em < NOW() OR usado = TRUE"
          );

          return {
            bloqueado: false,
            refresh_tokens_removidos:
              Number(refreshRevogados?.affectedRows || 0) + Number(refreshExpirados?.affectedRows || 0),
            sessoes_removidas: Number(sessoes?.affectedRows || 0),
            logins_removidos: Number(logins?.affectedRows || 0),
            step_up_removidos: Number(stepUp?.affectedRows || 0),
            rate_limits_removidos: Number(rateLimits?.affectedRows || 0),
            tokens_senha_removidos: Number(passwordTokens?.affectedRows || 0),
            tokens_email_removidos: Number(emailTokens?.affectedRows || 0),
          };
        });
      } catch (error) {
        logger.error("Falha no job de retencao de seguranca:", error);
        throw error;
      }
    },
  };
}
