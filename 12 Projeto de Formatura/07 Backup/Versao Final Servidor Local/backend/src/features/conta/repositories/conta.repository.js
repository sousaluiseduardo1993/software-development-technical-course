const QUOTA_PADRAO = JSON.stringify({ habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 });
const USO_PADRAO = JSON.stringify({ habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });
const CANAIS_PADRAO = JSON.stringify({ push: true, email: true, sms: false });
const CATEGORIAS_PADRAO = JSON.stringify({ habitos: true, refeicoes: true, treinos: true, agenda: true, cobranca: true, produto: true });

export function criarContaRepositorio({ pool }) {
  return {
    async garantirDefaultsUsuario(usuarioId) {
      await pool.query(
        `INSERT INTO conta_planos (usuario_id, nivel, ciclo, status, fim_teste, quota_json, uso_json)
         VALUES (?, 'free', 'monthly', 'active', NULL, CAST(? AS JSON), CAST(? AS JSON))
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [usuarioId, QUOTA_PADRAO, USO_PADRAO]
      );

      await pool.query(
        `INSERT INTO conta_preferencias_notificacao (usuario_id, canais_json, categorias_json, frequencia)
         VALUES (?, CAST(? AS JSON), CAST(? AS JSON), 'instant')
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [usuarioId, CANAIS_PADRAO, CATEGORIAS_PADRAO]
      );

      await pool.query(
        `INSERT INTO conta_seguranca (usuario_id, possui_2fa, codigos_recuperacao_json)
         VALUES (?, FALSE, JSON_ARRAY())
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [usuarioId]
      );

      await pool.query(
        `INSERT INTO cobranca_perfis (usuario_id, metodo_pagamento_mascara)
         VALUES (?, NULL)
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [usuarioId]
      );
    },

    async buscarContaCompleta(usuarioId) {
      const [[usuarios], [planos], [prefs], [billing], [faturas], [sessoes], [auditoria]] = await Promise.all([
        pool.query(
          `SELECT id, nome, email, email_pendente, telefone, idioma, fuso_horario
           FROM usuarios WHERE id = ? LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT nivel, ciclo, status, fim_teste, quota_json, uso_json
           FROM conta_planos WHERE usuario_id = ? LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT canais_json, categorias_json, frequencia
           FROM conta_preferencias_notificacao WHERE usuario_id = ? LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT metodo_pagamento_mascara
           FROM cobranca_perfis WHERE usuario_id = ? LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, DATE_FORMAT(data_fatura, '%Y-%m-%d') AS data_fatura, valor_centavos, moeda, status, descricao
           FROM cobranca_faturas
           WHERE usuario_id = ?
           ORDER BY data_fatura DESC, id DESC
           LIMIT 20`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, dispositivo, navegador, ip, ultimo_acesso, revogada_em
           FROM sessoes_usuario
           WHERE usuario_id = ? AND revogada_em IS NULL
           ORDER BY ultimo_acesso DESC
           LIMIT 50`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, dispositivo, localizacao, status, data_login
           FROM auditoria_login
           WHERE usuario_id = ?
           ORDER BY data_login DESC
           LIMIT 20`,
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
        `UPDATE usuarios
         SET nome = ?, telefone = ?, idioma = ?, fuso_horario = ?
         WHERE id = ?`,
        [
          payload.nome,
          payload.telefone || null,
          payload.idioma || "pt-BR",
          payload.fuso_horario || "America/Sao_Paulo",
          usuarioId,
        ]
      );
    },

    async prepararTrocaEmail(usuarioId, novoEmail, tokenHash, expiraEm) {
      await pool.transaction(async (connection) => {
        await connection.query("UPDATE usuarios SET email_pendente = ? WHERE id = ?", [
          novoEmail,
          usuarioId,
        ]);
        await connection.query(
          `UPDATE tokens_confirmacao_email
           SET usado = TRUE
           WHERE usuario_id = ? AND usado = FALSE`,
          [usuarioId]
        );
        await connection.query(
          `INSERT INTO tokens_confirmacao_email (usuario_id, novo_email, token_hash, expira_em, usado)
           VALUES (?, ?, ?, ?, FALSE)`,
          [usuarioId, novoEmail, tokenHash, expiraEm]
        );
      });
    },

    async cancelarTrocaEmail(usuarioId, novoEmail, tokenHash) {
      await pool.transaction(async (connection) => {
        await connection.query(
          `DELETE FROM tokens_confirmacao_email
           WHERE usuario_id = ? AND token_hash = ? AND usado = FALSE`,
          [usuarioId, tokenHash]
        );
        await connection.query(
          `UPDATE usuarios
           SET email_pendente = NULL
           WHERE id = ? AND email_pendente = ?`,
          [usuarioId, novoEmail]
        );
      });
    },

    async buscarUsuarioResumo(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, nome, email, email_pendente, telefone, idioma, fuso_horario, senha_hash
         FROM usuarios WHERE id = ? LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarUsuarioPorEmail(email, usuarioIgnorar = null) {
      if (usuarioIgnorar) {
        const [rows] = await pool.query("SELECT id, email FROM usuarios WHERE email = ? AND id <> ? LIMIT 1", [email, usuarioIgnorar]);
        return rows[0] || null;
      }
      const [rows] = await pool.query("SELECT id, email FROM usuarios WHERE email = ? LIMIT 1", [email]);
      return rows[0] || null;
    },

    async atualizarSenhaSemRotacao(usuarioId, senhaHash) {
      await pool.query(
        `UPDATE usuarios
         SET senha_hash = ?
         WHERE id = ?`,
        [senhaHash, usuarioId]
      );
    },

    async listarSessoes(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, dispositivo, navegador, ip, ultimo_acesso, revogada_em
         FROM sessoes_usuario
         WHERE usuario_id = ? AND revogada_em IS NULL
         ORDER BY ultimo_acesso DESC
         LIMIT 50`,
        [usuarioId]
      );
      return rows;
    },

    async limparHistoricoLogins(usuarioId) {
      const [result] = await pool.query(
        `DELETE FROM auditoria_login
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async revogarSessao(usuarioId, sessaoId, motivo = 'manual') {
      const [result] = await pool.query(
        `UPDATE sessoes_usuario
         SET revogada_em = NOW(), motivo_revogacao = ?
         WHERE id = ? AND usuario_id = ? AND revogada_em IS NULL`,
        [motivo, sessaoId, usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async revogarTodasSessoesExcetoJti(usuarioId, jtiAtual, motivo = 'manual_all') {
      const [result] = await pool.query(
        `UPDATE sessoes_usuario
         SET revogada_em = NOW(), motivo_revogacao = ?
         WHERE usuario_id = ? AND revogada_em IS NULL AND jti <> ?`,
        [motivo, usuarioId, jtiAtual]
      );
      return Number(result.affectedRows || 0);
    },

    async atualizarPreferenciasNotificacao(usuarioId, payload) {
      await pool.query(
        `UPDATE conta_preferencias_notificacao
         SET canais_json = ?, categorias_json = ?, frequencia = ?
         WHERE usuario_id = ?`,
        [payload.canais_json, payload.categorias_json, payload.frequencia, usuarioId]
      );
    },

    async atualizarPlanoComFatura(usuarioId, plano, fatura) {
      await pool.transaction(async (connection) => {
        await connection.query(
          `UPDATE conta_planos
           SET nivel = ?, status = ?, fim_teste = NULL
           WHERE usuario_id = ?`,
          [plano.nivel, plano.status, usuarioId]
        );
        await connection.query(
          `INSERT INTO cobranca_faturas (usuario_id, data_fatura, valor_centavos, moeda, status, descricao)
           VALUES (?, CURRENT_DATE, ?, ?, ?, ?)`,
          [
            usuarioId,
            fatura.valor_centavos,
            fatura.moeda || "BRL",
            fatura.status,
            fatura.descricao || null,
          ]
        );
      });
    },

    async limparHistoricoFaturas(usuarioId) {
      const [result] = await pool.query(
        `DELETE FROM cobranca_faturas
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async buscarFaturaPorId(usuarioId, faturaId) {
      const [rows] = await pool.query(
        `SELECT id, data_fatura, valor_centavos, moeda, status, descricao
         FROM cobranca_faturas
         WHERE usuario_id = ? AND id = ?
         LIMIT 1`,
        [usuarioId, faturaId]
      );
      return rows[0] || null;
    },

    async excluirConta(usuarioId) {
      await pool.query("DELETE FROM usuarios WHERE id = ?", [usuarioId]);
    },

  };
}
