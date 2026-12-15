import pool from "../config/db.js";
import { mapCategoryRow } from "../models/categoryModel.js";

const BASE_SELECT = `
  SELECT id, nome, tipo, usuario_id, created_at, updated_at
  FROM categories
`;

export async function listCategoriesByUserId(usuarioId) {
  const [rows] = await pool.query(
    `${BASE_SELECT} WHERE usuario_id = ? ORDER BY tipo ASC, nome ASC`,
    [usuarioId]
  );
  return rows.map(mapCategoryRow);
}

export async function findCategoryByIdAndUserId(id, usuarioId) {
  const [rows] = await pool.query(
    `${BASE_SELECT} WHERE id = ? AND usuario_id = ? LIMIT 1`,
    [id, usuarioId]
  );
  return mapCategoryRow(rows[0]);
}

export async function createCategory({ nome, tipo, usuarioId }) {
  const [result] = await pool.query(
    "INSERT INTO categories (nome, tipo, usuario_id) VALUES (?, ?, ?)",
    [nome, tipo, usuarioId]
  );

  return findCategoryByIdAndUserId(result.insertId, usuarioId);
}

export async function updateCategory({ id, nome, tipo, usuarioId }) {
  const [result] = await pool.query(
    "UPDATE categories SET nome = ?, tipo = ? WHERE id = ? AND usuario_id = ?",
    [nome, tipo, id, usuarioId]
  );

  if (result.affectedRows === 0) {
    return null;
  }

  return findCategoryByIdAndUserId(id, usuarioId);
}

export async function deleteCategory({ id, usuarioId }) {
  const [result] = await pool.query("DELETE FROM categories WHERE id = ? AND usuario_id = ?", [
    id,
    usuarioId
  ]);
  return result.affectedRows > 0;
}
