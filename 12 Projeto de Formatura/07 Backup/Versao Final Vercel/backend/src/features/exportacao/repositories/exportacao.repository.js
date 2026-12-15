export function criarExportacaoRepositorio({ pool }) {
  return {
    async buscarUsuario(usuarioId) {
      const [rows] = await pool.query(
        `SELECT nome, email, telefone
         FROM usuarios
         WHERE id = $1 LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarRefeicoes(usuarioId, limit) {
      const [rows] = await pool.query(
        `SELECT id, titulo, tipo_refeicao, calorias, TO_CHAR(data_hora, 'YYYY-MM-DD HH24:MI') AS data_hora
         FROM refeicoes
         WHERE usuario_id = $1 ORDER BY data_hora DESC NULLS LAST, id DESC LIMIT $2`,
        [usuarioId, limit]
      );
      return rows;
    },

    async buscarTreinos(usuarioId, limit) {
      const [rows] = await pool.query(
        `SELECT id, tipo, grupo_muscular, duracao_min
         FROM treinos
         WHERE usuario_id = $1 ORDER BY data_hora DESC NULLS LAST, id DESC LIMIT $2`,
        [usuarioId, limit]
      );
      return rows;
    },

    async buscarHidratacao(usuarioId, limit) {
      const [rows] = await pool.query(
        `SELECT id, TO_CHAR(data, 'YYYY-MM-DD') AS data, meta_diaria_ml, consumido_ml
         FROM hidratacao_diaria
         WHERE usuario_id = $1 ORDER BY data DESC, id DESC LIMIT $2`,
        [usuarioId, limit]
      );
      return rows;
    },

    async buscarHabitos(usuarioId, limit) {
      const [rows] = await pool.query(
        `SELECT id, titulo, horario, ativo
         FROM habitos
         WHERE usuario_id = $1 ORDER BY criado_em DESC, id DESC LIMIT $2`,
        [usuarioId, limit]
      );
      return rows;
    },

    async buscarAgenda(usuarioId, limit) {
      const [rows] = await pool.query(
        `SELECT id, titulo, descricao, TO_CHAR(data_evento, 'YYYY-MM-DD') AS data_evento, TO_CHAR(hora_evento, 'HH24:MI') AS hora_evento
         FROM agenda_eventos
         WHERE usuario_id = $1 ORDER BY data_evento DESC, hora_evento DESC, id DESC LIMIT $2`,
        [usuarioId, limit]
      );
      return rows;
    },
  };
}
