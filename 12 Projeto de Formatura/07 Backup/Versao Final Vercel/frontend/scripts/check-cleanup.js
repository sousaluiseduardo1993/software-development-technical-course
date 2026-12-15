import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, collectFiles, fail } from "./hardening-utils.js";

const SRC_DIR = path.resolve(ROOT_DIR, "src");
const FIX_MODE = process.argv.includes("--fix");

function isTargetFile(relativePath) {
  if (/\.(test|spec)\.(ts|tsx|js|jsx)$/.test(relativePath)) return false;
  if (/\/src\/(tests?|test)\//.test(relativePath)) return false;
  return true;
}

function getLineNumber(source, offset) {
  return source.slice(0, Math.max(0, offset)).split(/\r?\n/).length;
}

function collectViolations(source, relativePath) {
  const violations = [];
  const consoleRegex = /\bconsole\.log\s*\(/g;
  const todoRegex = /\bTODO\b|\bFIXME\b/g;

  let consoleMatch = consoleRegex.exec(source);
  while (consoleMatch) {
    violations.push(`${relativePath}:${getLineNumber(source, consoleMatch.index)} console.log proibido`);
    consoleMatch = consoleRegex.exec(source);
  }

  let todoMatch = todoRegex.exec(source);
  while (todoMatch) {
    violations.push(`${relativePath}:${getLineNumber(source, todoMatch.index)} marcador TODO/FIXME pendente`);
    todoMatch = todoRegex.exec(source);
  }

  return violations;
}

function autoFixCleanup(source) {
  const lines = source.split(/\r?\n/);
  const nextLines = [];

  for (const line of lines) {
    const trimmed = line.trim();

    const isStandaloneConsoleLog =
      /^console\.log\s*\([\s\S]*\)\s*;?$/.test(trimmed) ||
      /^void\s+console\.log\s*\([\s\S]*\)\s*;?$/.test(trimmed);

    if (isStandaloneConsoleLog) {
      continue;
    }

    if (/\/\/.*\b(TODO|FIXME)\b/.test(line)) {
      const sanitized = line.replace(/\/\/.*\b(TODO|FIXME)\b.*/g, "").trimEnd();
      if (sanitized.trim()) {
        nextLines.push(sanitized);
      }
      continue;
    }

    if (/\/\*[\s\S]*\b(TODO|FIXME)\b[\s\S]*\*\//.test(trimmed)) {
      const sanitized = line.replace(/\/\*[\s\S]*\b(TODO|FIXME)\b[\s\S]*\*\//g, "").trimEnd();
      if (sanitized.trim()) {
        nextLines.push(sanitized);
      }
      continue;
    }

    nextLines.push(line);
  }

  const normalized = `${nextLines.join("\n").replace(/\n{3,}/g, "\n\n")}\n`;
  return normalized;
}

function main() {
  const files = collectFiles(SRC_DIR, new Set([".ts", ".tsx", ".js", ".jsx"]));
  const violations = [];
  let fixedFiles = 0;

  for (const file of files) {
    const relativePath = file.relativePath;
    if (!isTargetFile(relativePath)) continue;

    const source = fs.readFileSync(file.absolutePath, "utf8");
    if (FIX_MODE) {
      const fixedSource = autoFixCleanup(source);
      if (fixedSource !== source) {
        fs.writeFileSync(file.absolutePath, fixedSource, "utf8");
        fixedFiles += 1;
      }
    }

    const currentSource = FIX_MODE ? fs.readFileSync(file.absolutePath, "utf8") : source;
    violations.push(...collectViolations(currentSource, relativePath));
  }

  if (violations.length > 0) {
    fail(`Cleanup validation failed:\n- ${violations.join("\n- ")}`);
  }

  if (FIX_MODE) {
    process.stdout.write(`Cleanup auto-fix completed (${fixedFiles} arquivo(s) atualizados).\n`);
  } else {
    process.stdout.write("Cleanup validation passed.\n");
  }
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
