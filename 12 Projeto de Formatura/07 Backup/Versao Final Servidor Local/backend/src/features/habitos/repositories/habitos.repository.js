export function criarHabitosRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, DATE_FORMAT(horario, '%H:%i') AS horario, ativo, criado_em
           FROM habitos
           WHERE usuario_id = ?
           ORDER BY criado_em DESC, id DESC
           LIMIT ? OFFSET ?`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
        `SELECT id, titulo, DATE_FORMAT(horario, '%H:%i') AS horario, ativo, criado_em
         FROM habitos
         WHERE usuario_id = ?
         ORDER BY criado_em DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM habitos WHERE usuario_id = ?", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, DATE_FORMAT(horario, '%H:%i') AS horario, ativo, criado_em
         FROM habitos WHERE id = ? AND usuario_id = ? LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO habitos (usuario_id, titulo, horario, ativo) VALUES (?, ?, ?, ?)`,
        [usuarioId, payload.titulo, payload.horario || null, Boolean(payload.ativo)]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE habitos
         SET titulo = ?, horario = ?, ativo = ?
         WHERE id = ? AND usuario_id = ?`,
        [payload.titulo, payload.horario || null, Boolean(payload.ativo), id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM habitos WHERE id = ? AND usuario_id = ?", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
