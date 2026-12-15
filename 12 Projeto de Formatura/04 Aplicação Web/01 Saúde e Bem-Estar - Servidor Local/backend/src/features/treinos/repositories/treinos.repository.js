export function criarTreinosRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, tipo, grupo_muscular, duracao_min, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, observacao, criado_em
           FROM treinos
           WHERE usuario_id = ?
           ORDER BY data_hora IS NULL, data_hora DESC, id DESC
           LIMIT ? OFFSET ?`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
         `SELECT id, tipo, grupo_muscular, duracao_min, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, observacao, criado_em
         FROM treinos
         WHERE usuario_id = ?
         ORDER BY data_hora IS NULL, data_hora DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM treinos WHERE usuario_id = ?", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, tipo, grupo_muscular, duracao_min, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, observacao, criado_em
         FROM treinos WHERE id = ? AND usuario_id = ? LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO treinos (usuario_id, tipo, grupo_muscular, duracao_min, data_hora, observacao)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [usuarioId, payload.tipo, payload.grupo_muscular || null, payload.duracao_min, payload.data_hora || null, payload.observacao || null]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE treinos
         SET tipo = ?, grupo_muscular = ?, duracao_min = ?, data_hora = ?, observacao = ?
         WHERE id = ? AND usuario_id = ?`,
        [payload.tipo, payload.grupo_muscular || null, payload.duracao_min, payload.data_hora || null, payload.observacao || null, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM treinos WHERE id = ? AND usuario_id = ?", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
