import pool from "../config/db.js";

export async function getSummaryTotals({ usuarioId, startDate, endDate }) {
  const [rows] = await pool.query(
    `
      SELECT
        COALESCE(SUM(CASE WHEN tipo = 'receita' THEN valor ELSE 0 END), 0) AS total_receitas,
        COALESCE(SUM(CASE WHEN tipo = 'despesa' THEN valor ELSE 0 END), 0) AS total_despesas
      FROM transactions
      WHERE usuario_id = ? AND data_lancamento BETWEEN ? AND ?
    `,
    [usuarioId, startDate, endDate]
  );
  return rows[0];
}

export async function getExpensesByCategory({ usuarioId, startDate, endDate }) {
  const [rows] = await pool.query(
    `
      SELECT
        c.id,
        c.nome,
        COALESCE(SUM(t.valor), 0) AS total
      FROM categories c
      INNER JOIN transactions t ON t.categoria_id = c.id
      WHERE c.usuario_id = ? AND t.tipo = 'despesa' AND t.data_lancamento BETWEEN ? AND ?
      GROUP BY c.id, c.nome
      ORDER BY total DESC
    `,
    [usuarioId, startDate, endDate]
  );
  return rows;
}
