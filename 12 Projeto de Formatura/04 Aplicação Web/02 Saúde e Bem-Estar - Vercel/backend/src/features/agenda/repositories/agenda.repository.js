export function criarAgendaRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, descricao, TO_CHAR(data_evento, 'YYYY-MM-DD') AS data_evento, TO_CHAR(hora_evento, 'HH24:MI') AS hora_evento, criado_em
           FROM agenda_eventos
           WHERE usuario_id = $1
           ORDER BY data_evento ASC, hora_evento ASC, id ASC
           LIMIT $2 OFFSET $3`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
        `SELECT id, titulo, descricao, TO_CHAR(data_evento, 'YYYY-MM-DD') AS data_evento, TO_CHAR(hora_evento, 'HH24:MI') AS hora_evento, criado_em
         FROM agenda_eventos
         WHERE usuario_id = $1
         ORDER BY data_evento ASC, hora_evento ASC, id ASC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM agenda_eventos WHERE usuario_id = $1", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, descricao, TO_CHAR(data_evento, 'YYYY-MM-DD') AS data_evento, TO_CHAR(hora_evento, 'HH24:MI') AS hora_evento, criado_em
         FROM agenda_eventos WHERE id = $1 AND usuario_id = $2 LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO agenda_eventos (usuario_id, titulo, descricao, data_evento, hora_evento)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [usuarioId, payload.titulo, payload.descricao || null, payload.data_evento, payload.hora_evento]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE agenda_eventos
         SET titulo = $1, descricao = $2, data_evento = $3, hora_evento = $4
         WHERE id = $5 AND usuario_id = $6`,
        [payload.titulo, payload.descricao || null, payload.data_evento, payload.hora_evento, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM agenda_eventos WHERE id = $1 AND usuario_id = $2", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
