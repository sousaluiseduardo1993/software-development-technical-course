import dotenv from "dotenv";
import mysql from "mysql2/promise";
import pg from "pg";

dotenv.config();

const MYSQL_CLIENT = "mysql";
const POSTGRES_CLIENT = "postgres";

function resolveDbClient() {
  const explicitClient = String(process.env.DB_CLIENT || "").trim().toLowerCase();

  if (explicitClient === MYSQL_CLIENT || explicitClient === POSTGRES_CLIENT) {
    return explicitClient;
  }

  if (process.env.POSTGRES_URL || process.env.DATABASE_URL) {
    return POSTGRES_CLIENT;
  }

  return MYSQL_CLIENT;
}

function normalizePostgresError(error) {
  if (!error || !error.code) {
    return error;
  }

  const originalCode = error.code;

  if (originalCode === "23505") {
    error.code = "ER_DUP_ENTRY";
    error.pgCode = originalCode;
    return error;
  }

  if (originalCode === "23503") {
    error.code = "ER_ROW_IS_REFERENCED_2";
    error.pgCode = originalCode;
  }

  return error;
}

function addPostgresPlaceholders(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function getStatementType(sql) {
  const match = String(sql || "")
    .trim()
    .match(/^(select|insert|update|delete)\b/i);

  return match ? match[1].toLowerCase() : "unknown";
}

function appendInsertReturningId(sql) {
  if (!/^\s*insert\b/i.test(sql) || /\breturning\b/i.test(sql)) {
    return sql;
  }

  return `${sql.replace(/;\s*$/, "")} RETURNING id`;
}

function createMysqlPool() {
  return mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "gestao_financeira_pessoal",
    dateStrings: true,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    queueLimit: 0
  });
}

function createPostgresPool() {
  const connectionString = process.env.POSTGRES_URL || process.env.DATABASE_URL;

  if (connectionString) {
    return new pg.Pool({ connectionString });
  }

  return new pg.Pool({
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432),
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "",
    database: process.env.PGDATABASE || process.env.DB_NAME || "gestao_financeira_pessoal",
    max: Number(process.env.DB_CONNECTION_LIMIT || 10)
  });
}

const dbClient = resolveDbClient();
const mysqlPool = dbClient === MYSQL_CLIENT ? createMysqlPool() : null;
const postgresPool = dbClient === POSTGRES_CLIENT ? createPostgresPool() : null;

async function queryPostgres(sql, params = []) {
  const statementType = getStatementType(sql);
  const finalSql =
    statementType === "insert" ? appendInsertReturningId(String(sql)) : String(sql);
  const queryText = params.length > 0 ? addPostgresPlaceholders(finalSql) : finalSql;

  try {
    const result = await postgresPool.query(queryText, params);

    if (statementType === "select") {
      return [result.rows, []];
    }

    if (statementType === "insert") {
      const insertId = result.rows.length > 0 && result.rows[0].id != null ? Number(result.rows[0].id) : 0;
      return [
        {
          insertId,
          affectedRows: result.rowCount || 0
        },
        []
      ];
    }

    if (statementType === "update" || statementType === "delete") {
      return [
        {
          affectedRows: result.rowCount || 0
        },
        []
      ];
    }

    return [result.rows, []];
  } catch (error) {
    throw normalizePostgresError(error);
  }
}

const pool = {
  client: dbClient,
  async query(sql, params = []) {
    if (dbClient === POSTGRES_CLIENT) {
      return queryPostgres(sql, params);
    }

    return mysqlPool.query(sql, params);
  },
  async end() {
    if (dbClient === POSTGRES_CLIENT) {
      await postgresPool.end();
      return;
    }

    await mysqlPool.end();
  }
};

export function getDbClient() {
  return dbClient;
}

export default pool;
