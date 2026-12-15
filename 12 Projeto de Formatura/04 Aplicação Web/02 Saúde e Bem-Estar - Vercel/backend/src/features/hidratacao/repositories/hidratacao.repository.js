export function criarHidratacaoRepositorio({ pool }) {
  return {
    async garantirRegistroHoje(usuarioId) {
      await pool.query(
        `INSERT INTO hidratacao_diaria (usuario_id, data, meta_diaria_ml, consumido_ml, quantidade_ml)
         VALUES ($1, CURRENT_DATE, 2000, 0, 0)
         ON CONFLICT (usuario_id, data) DO NOTHING`,
        [usuarioId]
      );
    },

    async buscarHoje(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml, atualizado_em
         FROM hidratacao_diaria
         WHERE usuario_id = $1 AND data = CURRENT_DATE
         LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async registrarConsumo(usuarioId, quantidadeMl) {
      return pool.transaction(async (connection) => {
        await connection.query(
          `INSERT INTO hidratacao_diaria (usuario_id, data, meta_diaria_ml, consumido_ml, quantidade_ml)
           VALUES ($1, CURRENT_DATE, 2000, 0, 0)
           ON CONFLICT (usuario_id, data) DO NOTHING`,
          [usuarioId]
        );
        const [beforeRows] = await connection.query(
          `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml, atualizado_em
             FROM hidratacao_diaria
            WHERE usuario_id = $1 AND data = CURRENT_DATE
            FOR UPDATE`,
          [usuarioId]
        );
        await connection.query(
          `INSERT INTO hidratacao_logs (usuario_id, data_hora, quantidade_ml)
           VALUES ($1, NOW(), $2)`,
          [usuarioId, quantidadeMl]
        );
        await connection.query(
          `UPDATE hidratacao_diaria
           SET consumido_ml = GREATEST(consumido_ml + $1, 0),
               quantidade_ml = GREATEST(quantidade_ml + $2, 0)
           WHERE usuario_id = $3 AND data = CURRENT_DATE`,
          [quantidadeMl, quantidadeMl, usuarioId]
        );
        const [afterRows] = await connection.query(
          `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml, atualizado_em
             FROM hidratacao_diaria
            WHERE usuario_id = $1 AND data = CURRENT_DATE`,
          [usuarioId]
        );
        return { antes: beforeRows[0] || null, depois: afterRows[0] || null };
      });
    },

    async atualizarMetaHoje(usuarioId, metaMl) {
      return pool.transaction(async (connection) => {
        await connection.query(
          `INSERT INTO hidratacao_diaria (usuario_id, data, meta_diaria_ml, consumido_ml, quantidade_ml)
           VALUES ($1, CURRENT_DATE, 2000, 0, 0)
           ON CONFLICT (usuario_id, data) DO NOTHING`,
          [usuarioId]
        );
        const [beforeRows] = await connection.query(
          `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml, atualizado_em
             FROM hidratacao_diaria
            WHERE usuario_id = $1 AND data = CURRENT_DATE
            FOR UPDATE`,
          [usuarioId]
        );
        await connection.query(
          `UPDATE hidratacao_diaria SET meta_diaria_ml = $1
            WHERE usuario_id = $2 AND data = CURRENT_DATE`,
          [metaMl, usuarioId]
        );
        const [afterRows] = await connection.query(
          `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml, atualizado_em
             FROM hidratacao_diaria
            WHERE usuario_id = $1 AND data = CURRENT_DATE`,
          [usuarioId]
        );
        return { antes: beforeRows[0] || null, depois: afterRows[0] || null };
      });
    },

    async remover(usuarioId, id) {
      const [result] = await pool.query("DELETE FROM hidratacao_diaria WHERE id = $1 AND usuario_id = $2", [id, usuarioId]);
      return Number(result.affectedRows || 0);
    },
  };
}
