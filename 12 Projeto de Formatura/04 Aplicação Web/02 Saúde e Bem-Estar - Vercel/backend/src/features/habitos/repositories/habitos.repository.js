export function criarHabitosRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, TO_CHAR(horario, 'HH24:MI') AS horario, ativo, criado_em
           FROM habitos
           WHERE usuario_id = $1
           ORDER BY criado_em DESC, id DESC
           LIMIT $2 OFFSET $3`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
        `SELECT id, titulo, TO_CHAR(horario, 'HH24:MI') AS horario, ativo, criado_em
         FROM habitos
         WHERE usuario_id = $1
         ORDER BY criado_em DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM habitos WHERE usuario_id = $1", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, TO_CHAR(horario, 'HH24:MI') AS horario, ativo, criado_em
         FROM habitos WHERE id = $1 AND usuario_id = $2 LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO habitos (usuario_id, titulo, horario, ativo) VALUES ($1, $2, $3, $4) RETURNING id`,
        [usuarioId, payload.titulo, payload.horario || null, Boolean(payload.ativo)]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE habitos
         SET titulo = $1, horario = $2, ativo = $3
         WHERE id = $4 AND usuario_id = $5`,
        [payload.titulo, payload.horario || null, Boolean(payload.ativo), id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM habitos WHERE id = $1 AND usuario_id = $2", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
