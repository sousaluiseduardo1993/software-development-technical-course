import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.resolve(__dirname, "../database/schema.sql");
const seedPath = path.resolve(__dirname, "../database/seed.sql");

async function run() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true
  });

  try {
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    const seedSql = fs.readFileSync(seedPath, "utf8");

    await connection.query(schemaSql);
    await connection.query(seedSql);

    // eslint-disable-next-line no-console
    console.log("Banco inicializado com schema e seed.");
  } finally {
    await connection.end();
  }
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Falha ao inicializar banco:", error.message);
  process.exit(1);
});
