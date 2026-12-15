export function criarRefeicoesRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao) {
      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT id, titulo, tipo_refeicao, calorias, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, descricao, observacao, criado_em
           FROM refeicoes
           WHERE usuario_id = $1
           ORDER BY data_hora IS NULL, data_hora DESC, id DESC
           LIMIT $2 OFFSET $3`,
          [usuarioId, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
         `SELECT id, titulo, tipo_refeicao, calorias, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, descricao, observacao, criado_em
         FROM refeicoes
         WHERE usuario_id = $1
         ORDER BY data_hora IS NULL, data_hora DESC, id DESC`,
        [usuarioId]
      );
      return rows;
    },

    async contar(usuarioId) {
      const [rows] = await pool.query("SELECT COUNT(*) AS total FROM refeicoes WHERE usuario_id = $1", [usuarioId]);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const [rows] = await pool.query(
        `SELECT id, titulo, tipo_refeicao, calorias, TO_CHAR(data_hora, 'YYYY-MM-DD"T"HH24:MI') AS data_hora, descricao, observacao, criado_em
         FROM refeicoes WHERE id = $1 AND usuario_id = $2 LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload) {
      const [result] = await pool.query(
        `INSERT INTO refeicoes (usuario_id, titulo, tipo_refeicao, calorias, data_hora, descricao, observacao)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [usuarioId, payload.titulo, payload.tipo_refeicao || null, payload.calorias, payload.data_hora || null, payload.descricao || null, payload.observacao || null]
      );
      return Number(result.insertId);
    },

    async atualizar(usuarioId, id, payload) {
      await pool.query(
        `UPDATE refeicoes
         SET titulo = $1, tipo_refeicao = $2, calorias = $3, data_hora = $4, descricao = $5, observacao = $6
         WHERE id = $7 AND usuario_id = $8`,
        [payload.titulo, payload.tipo_refeicao || null, payload.calorias, payload.data_hora || null, payload.descricao || null, payload.observacao || null, id, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM refeicoes WHERE id = $1 AND usuario_id = $2", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
