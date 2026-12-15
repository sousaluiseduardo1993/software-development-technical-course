import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const direction = process.argv[2];
const validDirections = new Set(["up", "down"]);

if (!validDirections.has(direction)) {
  // eslint-disable-next-line no-console
  console.error("Uso: npm run migrate:up:postgres OU npm run migrate:down:postgres");
  process.exit(1);
}

const migrationsDir = path.resolve(__dirname, "../database/postgres/migrations");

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

function listMigrations(targetDirection) {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(`_${targetDirection}.sql`))
    .sort((a, b) => a.localeCompare(b));

  return targetDirection === "down" ? files.reverse() : files;
}

async function checkDataConsistency(pool) {
  const result = await pool.query(`
    SELECT
      t.id AS transaction_id,
      t.usuario_id AS transaction_user_id,
      t.categoria_id AS category_id,
      t.tipo AS transaction_type,
      c.usuario_id AS category_user_id,
      c.tipo AS category_type
    FROM transactions t
    INNER JOIN categories c ON c.id = t.categoria_id
    WHERE t.usuario_id <> c.usuario_id OR t.tipo <> c.tipo
    ORDER BY t.id ASC
    LIMIT 20
  `);

  if (result.rows.length === 0) {
    return;
  }

  // eslint-disable-next-line no-console
  console.error("Migracao abortada: inconsistencias encontradas entre transactions e categories.");
  // eslint-disable-next-line no-console
  console.error("Corrija os registros abaixo antes de executar migrate:up:postgres:");
  // eslint-disable-next-line no-console
  console.table(result.rows);
  process.exit(1);
}

async function run() {
  const pool = createPostgresPool();

  try {
    const migrations = listMigrations(direction);

    if (migrations.length === 0) {
      // eslint-disable-next-line no-console
      console.log(`Nenhuma migracao '${direction}' encontrada em ${migrationsDir}`);
      return;
    }

    if (direction === "up") {
      await checkDataConsistency(pool);
    }

    for (const fileName of migrations) {
      const fullPath = path.join(migrationsDir, fileName);
      const sql = fs.readFileSync(fullPath, "utf8");

      // eslint-disable-next-line no-console
      console.log(`Executando migracao PostgreSQL: ${fileName}`);
      await pool.query(sql);
    }

    // eslint-disable-next-line no-console
    console.log(`Migracoes PostgreSQL '${direction}' executadas com sucesso.`);
  } finally {
    await pool.end();
  }
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Falha ao executar migracoes PostgreSQL:", error.message);
  process.exit(1);
});