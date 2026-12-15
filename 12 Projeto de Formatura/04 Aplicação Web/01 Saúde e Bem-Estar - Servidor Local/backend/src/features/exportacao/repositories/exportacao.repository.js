export function criarExportacaoRepositorio({ pool }) {
  return {
    async buscarUsuario(usuarioId) {
      const [rows] = await pool.query(
        `SELECT nome, email, telefone
         FROM usuarios
         WHERE id = ? LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarRefeicoes(usuarioId) {
      const [rows] = await pool.query(
        `SELECT titulo, tipo_refeicao, calorias, DATE_FORMAT(data_hora, '%Y-%m-%d %H:%i') AS data_hora
         FROM refeicoes
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return rows;
    },

    async buscarTreinos(usuarioId) {
      const [rows] = await pool.query(
        `SELECT tipo, grupo_muscular, duracao_min
         FROM treinos
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return rows;
    },

    async buscarHidratacao(usuarioId) {
      const [rows] = await pool.query(
        `SELECT DATE_FORMAT(data, '%Y-%m-%d') AS data, meta_diaria_ml, consumido_ml
         FROM hidratacao_diaria
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return rows;
    },

    async buscarHabitos(usuarioId) {
      const [rows] = await pool.query(
        `SELECT titulo, horario, ativo
         FROM habitos
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return rows;
    },

    async buscarAgenda(usuarioId) {
      const [rows] = await pool.query(
        `SELECT titulo, descricao, DATE_FORMAT(data_evento, '%Y-%m-%d') AS data_evento, DATE_FORMAT(hora_evento, '%H:%i') AS hora_evento
         FROM agenda_eventos
         WHERE usuario_id = ?`,
        [usuarioId]
      );
      return rows;
    },
  };
}
