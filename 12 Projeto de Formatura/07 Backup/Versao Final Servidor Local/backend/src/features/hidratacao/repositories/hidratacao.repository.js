export function criarHidratacaoRepositorio({ pool }) {
  return {
    async garantirRegistroHoje(usuarioId) {
      await pool.query(
        `INSERT INTO hidratacao_diaria (usuario_id, data, meta_diaria_ml, consumido_ml, quantidade_ml)
         VALUES (?, CURRENT_DATE, 2000, 0, 0)
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [usuarioId]
      );
    },

    async buscarHoje(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, DATE_FORMAT(data, '%Y-%m-%d') AS data, meta_diaria_ml, consumido_ml, atualizado_em
         FROM hidratacao_diaria
         WHERE usuario_id = ? AND data = CURRENT_DATE
         LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async registrarConsumo(usuarioId, quantidadeMl) {
      await pool.query(
        `INSERT INTO hidratacao_logs (usuario_id, data_hora, quantidade_ml)
         VALUES (?, NOW(), ?)`,
        [usuarioId, quantidadeMl]
      );

      await pool.query(
        `UPDATE hidratacao_diaria
         SET consumido_ml = GREATEST(consumido_ml + ?, 0),
             quantidade_ml = GREATEST(quantidade_ml + ?, 0)
         WHERE usuario_id = ? AND data = CURRENT_DATE`,
        [quantidadeMl, quantidadeMl, usuarioId]
      );
    },

    async atualizarMetaHoje(usuarioId, metaMl) {
      await pool.query(
        `UPDATE hidratacao_diaria
         SET meta_diaria_ml = ?
         WHERE usuario_id = ? AND data = CURRENT_DATE`,
        [metaMl, usuarioId]
      );
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM hidratacao_diaria WHERE id = ? AND usuario_id = ?", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
