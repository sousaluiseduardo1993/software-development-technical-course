export function criarAutenticacaoRepositorio({ pool }) {
  return {
    async transacao(work) {
      return pool.transaction(work);
    },

    async buscarUsuarioPorEmail(email, executor = pool) {
      const [rows] = await executor.query("SELECT * FROM usuarios WHERE email = $1 LIMIT 1", [email]);
      return rows[0] || null;
    },

    async buscarIdUsuarioPorEmail(email) {
      const [rows] = await pool.query("SELECT id FROM usuarios WHERE email = $1 LIMIT 1", [email]);
      return rows[0] || null;
    },

    async buscarUsuarioPorId(id, executor = pool) {
      const [rows] = await executor.query(
        `SELECT id, nome, email, role, status_conta, telefone, idioma, fuso_horario, token_versao
           FROM usuarios WHERE id = $1 LIMIT 1`,
        [id]
      );
      return rows[0] || null;
    },

    async buscarRoleUsuario(id) {
      const [rows] = await pool.query("SELECT role FROM usuarios WHERE id = $1 LIMIT 1", [id]);
      return rows[0] ? String(rows[0].role || "").trim().toLowerCase() : null;
    },

    async buscarStatusContaUsuario(id) {
      const [rows] = await pool.query("SELECT status_conta FROM usuarios WHERE id = $1 LIMIT 1", [id]);
      return rows[0] ? String(rows[0].status_conta || "").trim().toLowerCase() : null;
    },

    async buscarAcessoUsuario(id) {
      const [rows] = await pool.query("SELECT role, status_conta FROM usuarios WHERE id = $1 LIMIT 1", [id]);
      if (!rows[0]) return null;
      return {
        role: String(rows[0].role || "").trim().toLowerCase(),
        status_conta: String(rows[0].status_conta || "").trim().toLowerCase(),
      };
    },

    async buscarPrimeiroUsuarioId() {
      const [rows] = await pool.query("SELECT id FROM usuarios ORDER BY id ASC LIMIT 1");
      return rows[0] ? Number(rows[0].id) : null;
    },

    async criarUsuario({ nome, email, senhaHash }, executor = pool) {
      const [result] = await executor.query(
        "INSERT INTO usuarios (nome, email, senha_hash) VALUES ($1, $2, $3) RETURNING id",
        [nome, email, senhaHash]
      );
      return Number(result.insertId);
    },

    async criarSessao(usuarioId, jti, meta, executor = pool) {
      await executor.query(
        `INSERT INTO sessoes_usuario
          (usuario_id, jti, dispositivo, navegador, ip, user_agent, ultimo_acesso)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
        [usuarioId, jti, meta.dispositivo, meta.navegador, meta.ip, meta.userAgent]
      );
    },

    async registrarAuditoriaLogin(usuarioId, meta, status, executor = pool) {
      await executor.query(
        `INSERT INTO auditoria_login (usuario_id, dispositivo, navegador, ip, localizacao, status, data_login)
         VALUES ($1, $2, $3, $4, 'Online', $5, NOW())`,
        [usuarioId, meta.dispositivo, meta.navegador, meta.ip, status]
      );
    },

    async buscarSessaoAtivaPorJti(usuarioId, jti) {
      const [rows] = await pool.query(
        `SELECT id, revogada_em FROM sessoes_usuario
         WHERE usuario_id = $1 AND jti = $2 LIMIT 1`,
        [usuarioId, jti]
      );
      return rows[0] || null;
    },

    async atualizarUltimoAcessoSessao(usuarioId, jti) {
      await pool.query(
        `UPDATE sessoes_usuario SET ultimo_acesso = NOW()
         WHERE usuario_id = $1 AND jti = $2 AND revogada_em IS NULL`,
        [usuarioId, jti]
      );
    },

    async revogarSessaoPorJti(usuarioId, jti, motivo = "logout", executor = pool) {
      const [result] = await executor.query(
        `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = $1
         WHERE usuario_id = $2 AND jti = $3 AND revogada_em IS NULL`,
        [motivo, usuarioId, jti]
      );
      return Number(result.affectedRows || 0);
    },

    async obterTokenVersaoUsuario(usuarioId) {
      const [rows] = await pool.query("SELECT token_versao FROM usuarios WHERE id = $1 LIMIT 1", [usuarioId]);
      return rows[0] ? Number(rows[0].token_versao || 0) : null;
    },

    async atualizarHashSenhaSeAtual(usuarioId, hashAtual, novoHash) {
      const [result] = await pool.query(
        "UPDATE usuarios SET senha_hash = $1 WHERE id = $2 AND senha_hash = $3",
        [novoHash, usuarioId, hashAtual]
      );
      return Number(result.affectedRows || 0);
    },

    async criarRefreshToken(dados, executor = pool) {
      await executor.query(
        `INSERT INTO auth_refresh_tokens
          (usuario_id, session_jti, family_id, token_hash, expira_em)
         VALUES ($1, $2, $3, $4, $5)`,
        [dados.usuarioId, dados.sessionJti, dados.familyId, dados.tokenHash, dados.expiraEm]
      );
    },

    async rotacionarRefreshToken(tokenHash, novoTokenHash, novaExpiracao) {
      return pool.transaction(async (connection) => {
        const [rows] = await connection.query(
          `SELECT rt.*, u.nome, u.email, u.role, u.status_conta, u.telefone,
                  u.idioma, u.fuso_horario, u.token_versao,
                  s.id AS sessao_id, s.revogada_em AS sessao_revogada_em
             FROM auth_refresh_tokens rt
             JOIN usuarios u ON u.id = rt.usuario_id
             LEFT JOIN sessoes_usuario s
               ON s.usuario_id = rt.usuario_id AND s.jti = rt.session_jti
            WHERE rt.token_hash = $1
            FOR UPDATE OF rt`,
          [tokenHash]
        );
        const token = rows[0];
        if (!token) return { status: "invalid" };

        if (token.consumido_em || token.revogado_em) {
          await connection.query(
            "UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW()) WHERE family_id = $1",
            [token.family_id]
          );
          await connection.query(
            `UPDATE sessoes_usuario SET revogada_em = COALESCE(revogada_em, NOW()),
                    motivo_revogacao = COALESCE(motivo_revogacao, 'refresh_reuse')
              WHERE usuario_id = $1 AND jti = $2`,
            [token.usuario_id, token.session_jti]
          );
          return { status: "reused" };
        }

        if (new Date(token.expira_em).getTime() <= Date.now() || !token.sessao_id || token.sessao_revogada_em) {
          await connection.query(
            "UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW()) WHERE id = $1",
            [token.id]
          );
          return { status: "expired" };
        }

        await connection.query(
          `UPDATE auth_refresh_tokens
              SET consumido_em = NOW(), replaced_by_hash = $1
            WHERE id = $2`,
          [novoTokenHash, token.id]
        );
        await connection.query(
          `INSERT INTO auth_refresh_tokens
            (usuario_id, session_jti, family_id, token_hash, expira_em)
           VALUES ($1, $2, $3, $4, $5)`,
          [token.usuario_id, token.session_jti, token.family_id, novoTokenHash, novaExpiracao]
        );
        await connection.query(
          `UPDATE sessoes_usuario SET ultimo_acesso = NOW()
            WHERE usuario_id = $1 AND jti = $2 AND revogada_em IS NULL`,
          [token.usuario_id, token.session_jti]
        );
        return { status: "rotated", token };
      });
    },

    async revogarRefreshDaSessao(usuarioId, sessionJti, motivo = "logout", executor = pool) {
      const [result] = await executor.query(
        `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
          WHERE usuario_id = $1 AND session_jti = $2 AND revogado_em IS NULL`,
        [usuarioId, sessionJti]
      );
      return { total: Number(result.affectedRows || 0), motivo };
    },

    async criarTokenRedefinicao(usuarioId, tokenHash, expiraEm) {
      await pool.query(
        `INSERT INTO tokens_redefinicao_senha (usuario_id, token_hash, expira_em, usado)
         VALUES ($1, $2, $3, FALSE)`,
        [usuarioId, tokenHash, expiraEm]
      );
    },

    async removerTokenRedefinicao(tokenHash) {
      await pool.query("DELETE FROM tokens_redefinicao_senha WHERE token_hash = $1", [tokenHash]);
    },

    async invalidarTokensRedefinicaoAntigos(usuarioId, tokenHashAtual) {
      await pool.query(
        `UPDATE tokens_redefinicao_senha SET usado = TRUE
         WHERE usuario_id = $1 AND usado = FALSE AND token_hash <> $2`,
        [usuarioId, tokenHashAtual]
      );
    },

    async buscarTokenRedefinicaoValido(tokenHash) {
      const [rows] = await pool.query(
        `SELECT id, usuario_id FROM tokens_redefinicao_senha
         WHERE token_hash = $1 AND usado = FALSE AND expira_em > NOW() LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async redefinirSenhaCompleta(usuarioId, senhaHash, tokenHash) {
      return pool.transaction(async (connection) => {
        const [tokens] = await connection.query(
          `SELECT id FROM tokens_redefinicao_senha
           WHERE usuario_id = $1 AND token_hash = $2 AND usado = FALSE AND expira_em > NOW()
           FOR UPDATE`,
          [usuarioId, tokenHash]
        );
        if (!tokens[0]) return false;
        await connection.query(
          "UPDATE usuarios SET senha_hash = $1, token_versao = token_versao + 1 WHERE id = $2",
          [senhaHash, usuarioId]
        );
        await connection.query(
          "UPDATE tokens_redefinicao_senha SET usado = TRUE WHERE usuario_id = $1 AND usado = FALSE",
          [usuarioId]
        );
        await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'redefinicao_senha'
           WHERE usuario_id = $1 AND revogada_em IS NULL`,
          [usuarioId]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND revogado_em IS NULL`,
          [usuarioId]
        );
        return true;
      });
    },

    async revogarTodasSessoes(usuarioId, motivo) {
      await pool.transaction(async (connection) => {
        await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = $1
           WHERE usuario_id = $2 AND revogada_em IS NULL`,
          [motivo, usuarioId]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND revogado_em IS NULL`,
          [usuarioId]
        );
      });
    },

    async criarTokenConfirmacaoEmail(usuarioId, novoEmail, tokenHash, expiraEm) {
      await pool.transaction(async (connection) => {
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

    async buscarTokenConfirmacaoEmailValido(tokenHash) {
      const [rows] = await pool.query(
        `SELECT id, usuario_id, novo_email FROM tokens_confirmacao_email
         WHERE token_hash = $1 AND usado = FALSE AND expira_em > NOW() LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async confirmarTrocaEmail(usuarioId, novoEmail, tokenHash) {
      return pool.transaction(async (connection) => {
        const [tokens] = await connection.query(
          `SELECT id FROM tokens_confirmacao_email
           WHERE usuario_id = $1 AND token_hash = $2 AND usado = FALSE AND expira_em > NOW()
           FOR UPDATE`,
          [usuarioId, tokenHash]
        );
        if (!tokens[0]) return false;
        await connection.query(
          `UPDATE usuarios
           SET email = $1, email_pendente = NULL, token_versao = token_versao + 1
           WHERE id = $2`,
          [novoEmail, usuarioId]
        );
        await connection.query(
          "UPDATE tokens_confirmacao_email SET usado = TRUE WHERE usuario_id = $1 AND usado = FALSE",
          [usuarioId]
        );
        await connection.query(
          `UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'confirmacao_email'
           WHERE usuario_id = $1 AND revogada_em IS NULL`,
          [usuarioId]
        );
        await connection.query(
          `UPDATE auth_refresh_tokens SET revogado_em = COALESCE(revogado_em, NOW())
           WHERE usuario_id = $1 AND revogado_em IS NULL`,
          [usuarioId]
        );
        await connection.query("UPDATE tokens_confirmacao_email SET usado = TRUE WHERE token_hash = $1", [tokenHash]);
        return true;
      });
    },
  };
}
