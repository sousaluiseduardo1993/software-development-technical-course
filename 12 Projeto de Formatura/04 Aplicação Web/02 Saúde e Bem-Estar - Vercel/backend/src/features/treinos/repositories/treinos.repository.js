export function criarTreinosRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, tipo, grupo_muscular, duracao_min, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, observacao, criado_em
           FROM treinos
           WHERE usuario_id = $1
           ORDER BY data_hora IS NULL, data_hora DESC, id DESC
           LIMIT $2 OFFSET $3`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
         `SELECT id, tipo, grupo_muscular, duracao_min, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, observacao, criado_em
         FROM treinos
         WHERE usuario_id = $1
         ORDER BY data_hora IS NULL, data_hora DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM treinos WHERE usuario_id = $1", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, tipo, grupo_muscular, duracao_min, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, observacao, criado_em
         FROM treinos WHERE id = $1 AND usuario_id = $2 LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO treinos (usuario_id, tipo, grupo_muscular, duracao_min, data_hora, observacao)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [usuarioId, payload.tipo, payload.grupo_muscular || null, payload.duracao_min, payload.data_hora || null, payload.observacao || null]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE treinos
         SET tipo = $1, grupo_muscular = $2, duracao_min = $3, data_hora = $4, observacao = $5
         WHERE id = $6 AND usuario_id = $7`,
        [payload.tipo, payload.grupo_muscular || null, payload.duracao_min, payload.data_hora || null, payload.observacao || null, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM treinos WHERE id = $1 AND usuario_id = $2", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
