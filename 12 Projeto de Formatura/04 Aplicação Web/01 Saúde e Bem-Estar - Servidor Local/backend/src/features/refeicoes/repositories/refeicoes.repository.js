export function criarRefeicoesRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, tipo_refeicao, calorias, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, descricao, observacao, criado_em
           FROM refeicoes
           WHERE usuario_id = ?
           ORDER BY data_hora IS NULL, data_hora DESC, id DESC
           LIMIT ? OFFSET ?`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
         `SELECT id, titulo, tipo_refeicao, calorias, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, descricao, observacao, criado_em
         FROM refeicoes
         WHERE usuario_id = ?
         ORDER BY data_hora IS NULL, data_hora DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM refeicoes WHERE usuario_id = ?", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, tipo_refeicao, calorias, DATE_FORMAT(data_hora, '%Y-%m-%dT%H:%i') AS data_hora, descricao, observacao, criado_em
         FROM refeicoes WHERE id = ? AND usuario_id = ? LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO refeicoes (usuario_id, titulo, tipo_refeicao, calorias, data_hora, descricao, observacao)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [usuarioId, payload.titulo, payload.tipo_refeicao || null, payload.calorias, payload.data_hora || null, payload.descricao || null, payload.observacao || null]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE refeicoes
         SET titulo = ?, tipo_refeicao = ?, calorias = ?, data_hora = ?, descricao = ?, observacao = ?
         WHERE id = ? AND usuario_id = ?`,
        [payload.titulo, payload.tipo_refeicao || null, payload.calorias, payload.data_hora || null, payload.descricao || null, payload.observacao || null, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM refeicoes WHERE id = ? AND usuario_id = ?", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
