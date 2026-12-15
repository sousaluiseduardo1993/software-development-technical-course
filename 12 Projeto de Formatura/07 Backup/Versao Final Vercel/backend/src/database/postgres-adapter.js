import pg from "pg";

const { Pool } = pg;

function toInt(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeResult(result) {
  if (Array.isArray(result)) {
    return normalizeResult(result[result.length - 1]);
  }
  const command = String(result?.command || "").toUpperCase();
  if (["SELECT", "SHOW", "WITH"].includes(command)) return result?.rows || [];

  const rows = result?.rows || [];
  return {
    affectedRows: toInt(result?.rowCount),
    insertId: command === "INSERT" ? toInt(rows[0]?.id) : 0,
    rows,
  };
}

class PostgresConnectionAdapter {
  #client;

  constructor(client) {
    this.#client = client;
  }

  async query(sql, params = []) {
    const result = params.length
      ? await this.#client.query(sql, params)
      : await this.#client.query(sql);
    return [normalizeResult(result)];
  }

  async beginTransaction() {
    await this.#client.query("BEGIN");
  }

  async commit() {
    await this.#client.query("COMMIT");
  }

  async rollback() {
    await this.#client.query("ROLLBACK");
  }

  release() {
    this.#client.release();
  }
}

export class PostgresPoolAdapter {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async query(sql, params = []) {
    const result = params.length
      ? await this.#pool.query(sql, params)
      : await this.#pool.query(sql);
    return [normalizeResult(result)];
  }

  async getConnection() {
    return new PostgresConnectionAdapter(await this.#pool.connect());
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

export function criarPoolPostgres(config) {
  return new PostgresPoolAdapter(new Pool(config));
}
