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

  if (fs.existsSync(envPath)) {
    return;
  }

  fs.copyFileSync(envExamplePath, envPath);
  process.stdout.write("[ensure-env] .env criado automaticamente a partir de .env.example.\n");
}

run();
