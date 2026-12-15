import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const envExamplePath = path.resolve(rootDir, ".env.example");
const envPath = path.resolve(rootDir, ".env");

function run() {
  if (!fs.existsSync(envExamplePath)) {
    console.warn("[ensure-env] .env.example nao encontrado; nenhuma acao executada.");
    return;
  }

  if (!fs.existsSync(envPath) && process.env.NODE_ENV !== "production") {
    console.warn("[ensure-env] .env ausente. Configure variaveis no ambiente ou copie .env.example manualmente.");
  }
}

run();
