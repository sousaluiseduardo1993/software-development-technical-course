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

export function criarContaRepositorio({ pool }) {
  return {
    async garantirDefaultsUsuario(usuarioId, executor = pool) {
      await executor.query(
        `INSERT INTO conta_planos (usuario_id, nivel, ciclo, status, fim_teste, quota_json, uso_json)
         VALUES ($1, 'free', 'monthly', 'active', NULL, $2::jsonb, $3::jsonb)
         ON CONFLICT (usuario_id) DO NOTHING`,
        [usuarioId, QUOTA_PADRAO, USO_PADRAO]
      );
      await executor.query(
        `INSERT INTO conta_preferencias_notificacao (usuario_id, canais_json, categorias_json, frequencia)
         VALUES ($1, $2::jsonb, $3::jsonb, 'instant')
         ON CONFLICT (usuario_id) DO NOTHING`,
        [usuarioId, CANAIS_PADRAO, CATEGORIAS_PADRAO]
      );
      await executor.query(
        `INSERT INTO cobranca_perfis (usuario_id, metodo_pagamento_mascara)
         VALUES ($1, NULL) ON CONFLICT (usuario_id) DO NOTHING`,
        [usuarioId]
      );
    },

    async buscarContaCompleta(usuarioId) {
      const [[usuarios], [planos], [prefs], [billing], [faturas], [sessoes], [auditoria]] = await Promise.all([
        pool.query(
          `SELECT id, nome, email, email_pendente, telefone, idioma, fuso_horario
           FROM usuarios WHERE id = $1 LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT nivel, ciclo, status, fim_teste, quota_json, uso_json
           FROM conta_planos WHERE usuario_id = $1 LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT canais_json, categorias_json, frequencia
           FROM conta_preferencias_notificacao WHERE usuario_id = $1 LIMIT 1`,
          [usuarioId]
        ),
        pool.query("SELECT metodo_pagamento_mascara FROM cobranca_perfis WHERE usuario_id = $1 LIMIT 1", [usuarioId]),
        pool.query(
          `SELECT id, TO_CHAR(data_fatura, 'YYYY-MM-DD') AS data_fatura,
                  valor_centavos, moeda, status, descricao
           FROM cobranca_faturas WHERE usuario_id = $1
           ORDER BY data_fatura DESC, id DESC LIMIT 20`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, jti, dispositivo, navegador, ip, ultimo_acesso, revogada_em
           FROM sessoes_usuario WHERE usuario_id = $1 AND revogada_em IS NULL
           ORDER BY ultimo_acesso DESC LIMIT 50`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, dispositivo, localizacao, status, data_login
           FROM auditoria_login WHERE usuario_id = $1
           ORDER BY data_login DESC LIMIT 20`,
          [usuarioId]
        ),
      ]);
      return {
        usuario: usuarios[0] || null,
        plano: planos[0] || null,
        preferencias: prefs[0] || null,
        cobrancaPerfil: billing[0] || null,
        faturas,
        sessoes,
        auditoria,
      };
    },

    async atualizarPerfil(usuarioId, payload) {
      await pool.query(
        `UPDATE usuarios SET nome = $1, telefone = $2, idioma = $3, fuso_horario = $4 WHERE id = $5`,
        [payload.nome, payload.telefone || null, payload.idioma || "pt-BR", payload.fuso_horario || "America/Sao_Paulo", usuarioId]
      );
    },

    async prepararTrocaEmail(usuarioId, novoEmail, tokenHash, expiraEm) {
      await pool.transaction(async (connection) => {
        await connection.query("UPDATE usuarios SET email_pendente = $1 WHERE id = $2", [novoEmail, usuarioId]);
        await connection.query(
          "UPDATE tokens_confirmacao_email SET usado = TRUE WHERE usuario_id = $1 AND usado = FALSE",
          [usuarioId]
        );
        await connection.query(
          `INSERT INTO tokens_confirmacao_email (usuario_id, novo_email, token_hash, expira_em, usado)
           VALUES ($1, $2, $3, $4, FALSE)`,
          [usuarioId, novoEmail, tokenHash, expiraEm]
        );
      });
    },

    async cancelarTrocaEmail(usuarioId, novoEmail, tokenHash) {
      await pool.transaction(async (connection) => {
        await connection.query(
          `DELETE FROM tokens_confirmacao_email
           WHERE usuario_id = $1 AND token_hash = $2 AND usado = FALSE`,
          [usuarioId, tokenHash]
        );
        await connection.query(
          "UPDATE usuarios SET email_pendente = NULL WHERE id = $1 AND email_pendente = $2",
          [usuarioId, novoEmail]
        );
      });
    },

    async buscarUsuarioResumo(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, nome, email, email_pendente, telefone, idioma, fuso_horario, senha_hash, role
         FROM usuarios WHERE id = $1 LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarUsuarioPorEmail(email, usuarioIgnorar = null) {
      const [rows] = usuarioIgnorar
        ? await pool.query("SELECT id, email FROM usuarios WHERE email = $1 AND id <> $2 LIMIT 1", [email, usuarioIgnorar])
        : await pool.query("SELECT id, email FROM usuarios WHERE email = $1 LIMIT 1", [email]);
      return rows[0] || null;
    },

    async trocarSenhaPreservandoSessaoAtual(usuarioId, senhaHash, jtiAtual) {
      return pool.transaction(async (connection) => {
        await connection.query("UPDATE usuarios SET senha_hash = $1 WHERE id = $2", [senhaHash, usuarioId]);
        const [sessoes] = await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'troca_senha'
           WHERE usuario_id = $1 AND revogada_em IS NULL AND jti <> $2`,
          [usuarioId, jtiAtual]
        );
        await connection.query(
          `UPDATE admin_step_up_tokens SET revogado_em = NOW()
           WHERE admin_usuario_id = $1 AND revogado_em IS NULL`,
          [usuarioId]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND session_jti <> $2 AND revogado_em IS NULL`,
          [usuarioId, jtiAtual]
        );
        return Number(sessoes.affectedRows || 0);
      });
    },

    async listarSessoes(usuarioId) {
      const [rows] = await pool.query(
         `SELECT id, jti, dispositivo, navegador, ip, ultimo_acesso, revogada_em
         FROM sessoes_usuario WHERE usuario_id = $1 AND revogada_em IS NULL
         ORDER BY ultimo_acesso DESC LIMIT 50`,
        [usuarioId]
      );
      return rows;
    },

    async buscarSessaoAtivaPorId(usuarioId, sessaoId) {
      const [rows] = await pool.query(
        `SELECT id, jti
           FROM sessoes_usuario
          WHERE id = $1 AND usuario_id = $2 AND revogada_em IS NULL
          LIMIT 1`,
        [sessaoId, usuarioId]
      );
      return rows[0] || null;
    },

    async limparHistoricoLogins(usuarioId) {
      const [result] = await pool.query("DELETE FROM auditoria_login WHERE usuario_id = $1", [usuarioId]);
      return Number(result.affectedRows || 0);
    },

    async revogarSessao(usuarioId, sessaoId, motivo = "manual") {
      return pool.transaction(async (connection) => {
        const [result] = await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = $1
           WHERE id = $2 AND usuario_id = $3 AND revogada_em IS NULL
           RETURNING jti`,
          [motivo, sessaoId, usuarioId]
        );
        const jti = result.rows?.[0]?.jti;
        if (!jti) return 0;
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND session_jti = $2 AND revogado_em IS NULL`,
          [usuarioId, jti]
        );
        return 1;
      });
    },

    async revogarTodasSessoesExcetoJti(usuarioId, jtiAtual, motivo = "manual_all") {
      return pool.transaction(async (connection) => {
        const [result] = await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = $1
           WHERE usuario_id = $2 AND revogada_em IS NULL AND jti <> $3`,
          [motivo, usuarioId, jtiAtual]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND session_jti <> $2 AND revogado_em IS NULL`,
          [usuarioId, jtiAtual]
        );
        return Number(result.affectedRows || 0);
      });
    },

    async atualizarPreferenciasNotificacao(usuarioId, payload) {
      await pool.query(
        `UPDATE conta_preferencias_notificacao
         SET canais_json = $1::jsonb, categorias_json = $2::jsonb, frequencia = $3
         WHERE usuario_id = $4`,
        [payload.canais_json, payload.categorias_json, payload.frequencia, usuarioId]
      );
    },

    async atualizarPlanoComFatura(usuarioId, plano, fatura) {
      const quotas = {
        free: { habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 },
        pro: { habitos: 1000, refeicoes: 5000, treinos: 1500, agenda: 2500 },
      };
      await pool.transaction(async (connection) => {
        await connection.query(
          `UPDATE conta_planos
              SET nivel = $1, status = $2, fim_teste = NULL, quota_json = $3::jsonb
            WHERE usuario_id = $4`,
          [plano.nivel, plano.status, JSON.stringify(quotas[plano.nivel] || quotas.free), usuarioId]
        );
        await connection.query(
          `INSERT INTO cobranca_faturas (usuario_id, data_fatura, valor_centavos, moeda, status, descricao)
           VALUES ($1, CURRENT_DATE, $2, $3, $4, $5)`,
          [usuarioId, fatura.valor_centavos, fatura.moeda || "BRL", fatura.status, fatura.descricao || null]
        );
      });
    },

    async limparHistoricoFaturas(usuarioId) {
      const [result] = await pool.query("DELETE FROM cobranca_faturas WHERE usuario_id = $1", [usuarioId]);
      return Number(result.affectedRows || 0);
    },

    async buscarFaturaPorId(usuarioId, faturaId) {
      const [rows] = await pool.query(
        `SELECT id, data_fatura, valor_centavos, moeda, status, descricao
         FROM cobranca_faturas WHERE usuario_id = $1 AND id = $2 LIMIT 1`,
        [usuarioId, faturaId]
      );
      return rows[0] || null;
    },

    async softDeleteContaPropria(usuarioId, motivo, purgeAgendadoEm) {
      return pool.transaction(async (connection) => {
        const [rows] = await connection.query(
          "SELECT id, role, status_conta FROM usuarios WHERE id = $1 FOR UPDATE",
          [usuarioId]
        );
        const usuario = rows[0];
        if (!usuario) return { codigo: "NAO_ENCONTRADO" };
        if (String(usuario.role) === "admin") return { codigo: "ADMIN_NAO_PODE_AUTOEXCLUIR" };

        await connection.query(
          `UPDATE usuarios
           SET status_conta = 'soft_deleted', status_conta_motivo = $1,
               soft_deleted_em = NOW(), purge_agendado_em = $2,
               token_versao = token_versao + 1
           WHERE id = $3`,
          [motivo, purgeAgendadoEm, usuarioId]
        );
        await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'auto_soft_delete'
           WHERE usuario_id = $1 AND revogada_em IS NULL`,
          [usuarioId]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND revogado_em IS NULL`,
          [usuarioId]
        );
        return { codigo: "OK" };
      });
    },
  };
}
