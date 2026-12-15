import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.resolve(__dirname, "../database/postgres/schema.sql");
const seedPath = path.resolve(__dirname, "../database/postgres/seed.sql");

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

async function run() {
  const pool = createPostgresPool();

  try {
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    const seedSql = fs.readFileSync(seedPath, "utf8");

    await pool.query(schemaSql);
    await pool.query(seedSql);

    // eslint-disable-next-line no-console
    console.log("Banco PostgreSQL inicializado com schema e seed.");
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Falha ao inicializar PostgreSQL:", error.message);
  process.exit(1);
});