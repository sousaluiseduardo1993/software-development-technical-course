import pool from "../config/db.js";
import { mapUserRow } from "../models/userModel.js";

const BASE_SELECT = `
  SELECT id, nome, email, senha_hash, created_at, updated_at
  FROM users
`;

export async function findUserByEmail(email) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE email = ? LIMIT 1`, [email]);
  return mapUserRow(rows[0]);
}

export async function findUserById(id) {
  const [rows] = await pool.query(`${BASE_SELECT} WHERE id = ? LIMIT 1`, [id]);
  return mapUserRow(rows[0]);
}

export async function createUser({ nome, email, senhaHash }) {
  const [result] = await pool.query(
    "INSERT INTO users (nome, email, senha_hash) VALUES (?, ?, ?)",
    [nome, email, senhaHash]
  );
  return findUserById(result.insertId);
}
