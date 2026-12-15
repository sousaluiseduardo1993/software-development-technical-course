import mysql from "mysql2/promise";

function toInt(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeResult(command, payload) {
  const normalizedCommand = String(command || "").trim().toUpperCase();

  if (normalizedCommand === "SELECT" || normalizedCommand === "SHOW" || normalizedCommand === "DESCRIBE") {
    return Array.isArray(payload) ? payload : [];
  }

  if (normalizedCommand === "INSERT") {
    return {
      affectedRows: toInt(payload?.affectedRows),
      insertId: toInt(payload?.insertId),
    };
  }

  return {
    affectedRows: toInt(payload?.affectedRows),
  };
}

function firstKeyword(sql) {
  const match = String(sql || "").trim().match(/^([a-zA-Z_]+)/);
  return match ? match[1].toUpperCase() : "";
}

class MySqlConnectionAdapter {
  #connection;

  constructor(connection) {
    this.#connection = connection;
  }

  async query(sql, params = []) {
    const [result] = await this.#connection.query(sql, params);
    return [normalizeResult(firstKeyword(sql), result)];
  }

  async beginTransaction() {
    await this.#connection.beginTransaction();
  }

  async commit() {
    await this.#connection.commit();
  }

  async rollback() {
    await this.#connection.rollback();
  }

  release() {
    this.#connection.release();
  }
}

export class MySqlPoolAdapter {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async query(sql, params = []) {
    const [result] = await this.#pool.query(sql, params);
    return [normalizeResult(firstKeyword(sql), result)];
  }

  async getConnection() {
    const connection = await this.#pool.getConnection();
    return new MySqlConnectionAdapter(connection);
  }

  async transaction(work) {
    const connection = await this.getConnection();
    try {
      await connection.beginTransaction();
      const result = await work(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async end() {
    await this.#pool.end();
  }
}

export function criarPoolMySql(config) {
  const pool = mysql.createPool(config);
  return new MySqlPoolAdapter(pool);
}
