export function criarAgendaRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, descricao, DATE_FORMAT(data_evento, '%Y-%m-%d') AS data_evento, DATE_FORMAT(hora_evento, '%H:%i') AS hora_evento, criado_em
           FROM agenda_eventos
           WHERE usuario_id = ?
           ORDER BY data_evento ASC, hora_evento ASC, id ASC
           LIMIT ? OFFSET ?`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
        `SELECT id, titulo, descricao, DATE_FORMAT(data_evento, '%Y-%m-%d') AS data_evento, DATE_FORMAT(hora_evento, '%H:%i') AS hora_evento, criado_em
         FROM agenda_eventos
         WHERE usuario_id = ?
         ORDER BY data_evento ASC, hora_evento ASC, id ASC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM agenda_eventos WHERE usuario_id = ?", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, descricao, DATE_FORMAT(data_evento, '%Y-%m-%d') AS data_evento, DATE_FORMAT(hora_evento, '%H:%i') AS hora_evento, criado_em
         FROM agenda_eventos WHERE id = ? AND usuario_id = ? LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO agenda_eventos (usuario_id, titulo, descricao, data_evento, hora_evento)
         VALUES (?, ?, ?, ?, ?)`,
        [usuarioId, payload.titulo, payload.descricao || null, payload.data_evento, payload.hora_evento]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE agenda_eventos
         SET titulo = ?, descricao = ?, data_evento = ?, hora_evento = ?
         WHERE id = ? AND usuario_id = ?`,
        [payload.titulo, payload.descricao || null, payload.data_evento, payload.hora_evento, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM agenda_eventos WHERE id = ? AND usuario_id = ?", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
