import pool from "../config/db.js";
import { mapTransactionRow } from "../models/transactionModel.js";

const BASE_SELECT = `
  SELECT
    t.id,
    t.descricao,
    t.valor,
    t.tipo,
    t.data_lancamento,
    t.usuario_id,
    t.categoria_id,
    c.nome AS categoria_nome,
    t.created_at,
    t.updated_at
  FROM transactions t
  INNER JOIN categories c ON c.id = t.categoria_id AND c.usuario_id = t.usuario_id
`;

export async function listTransactionsByUser({
  usuarioId,
  startDate,
  endDate,
  categoriaId,
  tipo,
  limit
}) {
  const conditions = ["t.usuario_id = ?"];
  const params = [usuarioId];

  if (startDate && endDate) {
    conditions.push("t.data_lancamento BETWEEN ? AND ?");
    params.push(startDate, endDate);
  }

  if (categoriaId) {
    conditions.push("t.categoria_id = ?");
    params.push(categoriaId);
  }

  if (tipo) {
    conditions.push("t.tipo = ?");
    params.push(tipo);
  }

  let sql = `${BASE_SELECT} WHERE ${conditions.join(" AND ")} ORDER BY t.data_lancamento DESC, t.id DESC`;

  if (limit) {
    sql += " LIMIT ?";
    params.push(limit);
  }

  const [rows] = await pool.query(sql, params);
  return rows.map(mapTransactionRow);
}

export async function findTransactionByIdAndUserId(id, usuarioId) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE t.id = ? AND t.usuario_id = ? LIMIT 1`, [
    id,
    usuarioId
  ]);
  return mapTransactionRow(rows[0]);
}

export async function createTransaction({
  descricao,
  valor,
  tipo,
  dataLancamento,
  usuarioId,
  categoriaId
}) {
  const [result] = await pool.query(
    `
      INSERT INTO transactions (descricao, valor, tipo, data_lancamento, usuario_id, categoria_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [descricao, valor, tipo, dataLancamento, usuarioId, categoriaId]
  );

  return findTransactionByIdAndUserId(result.insertId, usuarioId);
}

export async function updateTransaction({
  id,
  descricao,
  valor,
  tipo,
  dataLancamento,
  usuarioId,
  categoriaId
}) {
  const [result] = await pool.query(
    `
      UPDATE transactions
      SET descricao = ?, valor = ?, tipo = ?, data_lancamento = ?, categoria_id = ?
      WHERE id = ? AND usuario_id = ?
    `,
    [descricao, valor, tipo, dataLancamento, categoriaId, id, usuarioId]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return findTransactionByIdAndUserId(id, usuarioId);
}

export async function deleteTransaction({ id, usuarioId }) {
  const [result] = await pool.query("DELETE FROM transactions WHERE id = ? AND usuario_id = ?", [
    id,
    usuarioId
  ]);
  return result.affectedRows > 0;
}

export async function countTransactionsByCategory({ categoriaId, usuarioId }) {
  const [rows] = await pool.query(
    `
      SELECT COUNT(*) AS total
      FROM transactions
      WHERE categoria_id = ? AND usuario_id = ?
    `,
    [categoriaId, usuarioId]
  );

  return Number(rows[0]?.total || 0);
}
