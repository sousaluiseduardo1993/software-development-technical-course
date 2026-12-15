export function criarAutenticacaoRepositorio({ pool }) {
  return {
    async buscarUsuarioPorEmail(email) {
      const [rows] = await pool.query(
        "SELECT *, status_conta FROM usuarios WHERE email = ? LIMIT 1",
        [email]
      );
      return rows[0] || null;
    },

    async buscarIdUsuarioPorEmail(email) {
      const [rows] = await pool.query("SELECT id FROM usuarios WHERE email = ? LIMIT 1", [email]);
      return rows[0] || null;
    },

    async buscarUsuarioPorId(id) {
      const [rows] = await pool.query(
        `SELECT id, nome, email, role, status_conta, telefone, idioma, fuso_horario, token_versao
         FROM usuarios WHERE id = ? LIMIT 1`,
        [id]
      );
      return rows[0] || null;
    },

    async buscarRoleUsuario(id) {
      const [rows] = await pool.query("SELECT role FROM usuarios WHERE id = ? LIMIT 1", [id]);
      return rows[0] ? String(rows[0].role || "").trim().toLowerCase() : null;
    },

    async buscarStatusContaUsuario(id) {
      const [rows] = await pool.query("SELECT status_conta FROM usuarios WHERE id = ? LIMIT 1", [id]);
      return rows[0] ? String(rows[0].status_conta || "").trim().toLowerCase() : null;
    },

    async buscarAcessoUsuario(id) {
      const [rows] = await pool.query(
        "SELECT role, status_conta FROM usuarios WHERE id = ? LIMIT 1",
        [id]
      );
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

    async criarUsuario({ nome, email, senhaHash }) {
      const [result] = await pool.query(
        "INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)",
        [nome, email, senhaHash]
      );
      return Number(result.insertId);
    },

    async criarSessao(usuarioId, jti, meta) {
      await pool.query(
        `INSERT INTO sessoes_usuario
          (usuario_id, jti, dispositivo, navegador, ip, user_agent, ultimo_acesso)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [usuarioId, jti, meta.dispositivo, meta.navegador, meta.ip, meta.userAgent]
      );
    },

    async registrarAuditoriaLogin(usuarioId, meta, status) {
      await pool.query(
        `INSERT INTO auditoria_login (usuario_id, dispositivo, navegador, ip, localizacao, status, data_login)
         VALUES (?, ?, ?, ?, 'Online', ?, NOW())`,
        [usuarioId, meta.dispositivo, meta.navegador, meta.ip, status]
      );
    },

    async buscarSessaoAtivaPorJti(usuarioId, jti) {
      const [rows] = await pool.query(
        `SELECT id, revogada_em
         FROM sessoes_usuario
         WHERE usuario_id = ? AND jti = ?
         LIMIT 1`,
        [usuarioId, jti]
      );
      return rows[0] || null;
    },

    async atualizarUltimoAcessoSessao(usuarioId, jti) {
      await pool.query(
        `UPDATE sessoes_usuario
         SET ultimo_acesso = NOW()
         WHERE usuario_id = ? AND jti = ? AND revogada_em IS NULL`,
        [usuarioId, jti]
      );
    },

    async revogarSessaoPorJti(usuarioId, jti, motivo = "logout") {
      const [result] = await pool.query(
        `UPDATE sessoes_usuario
         SET revogada_em = NOW(), motivo_revogacao = ?
         WHERE usuario_id = ? AND jti = ? AND revogada_em IS NULL`,
        [motivo, usuarioId, jti]
      );
      return Number(result.affectedRows || 0);
    },

    async obterTokenVersaoUsuario(usuarioId) {
      const [rows] = await pool.query("SELECT token_versao FROM usuarios WHERE id = ? LIMIT 1", [usuarioId]);
      return rows[0] ? Number(rows[0].token_versao || 0) : null;
    },

    async criarTokenRedefinicao(usuarioId, tokenHash, expiraEm) {
      await pool.query(
        `INSERT INTO tokens_redefinicao_senha (usuario_id, token_hash, expira_em, usado)
         VALUES (?, ?, ?, FALSE)`,
        [usuarioId, tokenHash, expiraEm]
      );
    },

    async removerTokenRedefinicao(tokenHash) {
      await pool.query("DELETE FROM tokens_redefinicao_senha WHERE token_hash = ?", [tokenHash]);
    },

    async invalidarTokensRedefinicaoAntigos(usuarioId, tokenHashAtual) {
      await pool.query(
        `UPDATE tokens_redefinicao_senha
         SET usado = TRUE
         WHERE usuario_id = ? AND usado = FALSE AND token_hash <> ?`,
        [usuarioId, tokenHashAtual]
      );
    },

    async buscarTokenRedefinicaoValido(tokenHash) {
      const [rows] = await pool.query(
        `SELECT id, usuario_id
         FROM tokens_redefinicao_senha
         WHERE token_hash = ? AND usado = FALSE AND expira_em > NOW()
         LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async redefinirSenhaComRotacao(usuarioId, senhaHash) {
      await pool.query(
        `UPDATE usuarios
         SET senha_hash = ?, token_versao = token_versao + 1
         WHERE id = ?`,
        [senhaHash, usuarioId]
      );
    },

    async invalidarTodosTokensRedefinicao(usuarioId) {
      await pool.query(
        `UPDATE tokens_redefinicao_senha
         SET usado = TRUE
         WHERE usuario_id = ? AND usado = FALSE`,
        [usuarioId]
      );
    },

    async revogarTodasSessoes(usuarioId, motivo) {
      await pool.query(
        `UPDATE sessoes_usuario
         SET revogada_em = NOW(), motivo_revogacao = ?
         WHERE usuario_id = ? AND revogada_em IS NULL`,
        [motivo, usuarioId]
      );
    },

    async criarTokenConfirmacaoEmail(usuarioId, novoEmail, tokenHash, expiraEm) {
      await pool.query(
        `UPDATE tokens_confirmacao_email
         SET usado = TRUE
         WHERE usuario_id = ? AND usado = FALSE`,
        [usuarioId]
      );

      await pool.query(
        `INSERT INTO tokens_confirmacao_email (usuario_id, novo_email, token_hash, expira_em, usado)
         VALUES (?, ?, ?, ?, FALSE)`,
        [usuarioId, novoEmail, tokenHash, expiraEm]
      );
    },

    async buscarTokenConfirmacaoEmailValido(tokenHash) {
      const [rows] = await pool.query(
        `SELECT id, usuario_id, novo_email
         FROM tokens_confirmacao_email
         WHERE token_hash = ? AND usado = FALSE AND expira_em > NOW()
         LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async confirmarTrocaEmail(usuarioId, novoEmail, tokenHash) {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();

        await conn.query("UPDATE usuarios SET email = ?, email_pendente = NULL WHERE id = ?", [novoEmail, usuarioId]);
        await conn.query(
          `UPDATE tokens_confirmacao_email
           SET usado = TRUE
           WHERE usuario_id = ? AND usado = FALSE`,
          [usuarioId]
        );
        await conn.query("UPDATE tokens_confirmacao_email SET usado = TRUE WHERE token_hash = ?", [tokenHash]);

        await conn.commit();
      } catch (erro) {
        await conn.rollback();
        throw erro;
      } finally {
        conn.release();
      }
    },
  };
}
