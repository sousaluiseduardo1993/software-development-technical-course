import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..", "..");

const IGNORE_DIRS = new Set([
  ".git",
  "node_modules",
  "dist",
  "build",
  "coverage",
  ".next",
  ".cache",
]);

const IGNORE_FILE_NAMES = new Set([
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
]);

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".pdf",
  ".woff",
  ".woff2",
  ".zip",
  ".gz",
  ".7z",
  ".mp4",
  ".mp3",
  ".wav",
  ".ttf",
  ".eot",
  ".bin",
]);

const PADROES = [
  { nome: "OpenAI key", regex: /\bsk-[A-Za-z0-9]{20,}\b/g },
  { nome: "Google API key", regex: /\bAIza[0-9A-Za-z_-]{20,}\b/g },
  { nome: "Slack token", regex: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { nome: "Private key block", regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/g },
  {
    nome: "Database URL with credentials",
    regex: /\b(?:postgres(?:ql)?|mongodb(?:\+srv)?):\/\/[^/\s:@]+:[^/\s@]+@/gi,
  },
  {
    nome: "Hardcoded secret assignment",
    regex: /\b(?:api[_-]?key|access[_-]?token|secret|password)\b\s*[:=]\s*["'`][^"'`\n]{16,}["'`]/gi,
  },
];

const PLACEHOLDER_REGEX = /\b(change[_-]?me|example|placeholder|dummy|localhost|dev_only|token=\{token\})\b/i;

function isIgnoredFile(filePath) {
  const base = path.basename(filePath);
  if (base.startsWith(".env")) return true;
  if (IGNORE_FILE_NAMES.has(base)) return true;

  const ext = path.extname(base).toLowerCase();
  return BINARY_EXTENSIONS.has(ext);
}

function walk(dirPath, collected = []) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walk(fullPath, collected);
      continue;
    }

    if (!entry.isFile()) continue;
    if (isIgnoredFile(fullPath)) continue;
    collected.push(fullPath);
  }

  return collected;
}

function lineAt(content, index) {
  return content.slice(0, index).split(/\r?\n/).length;
}

function snippetAt(content, index) {
  const lineNumber = lineAt(content, index);
  const line = content.split(/\r?\n/)[lineNumber - 1] || "";
  return line.trim().slice(0, 220);
}

function scanFile(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const findings = [];

  for (const pattern of PADROES) {
    pattern.regex.lastIndex = 0;
    let match = pattern.regex.exec(content);

    while (match) {
      const found = String(match[0] || "");
      if (!PLACEHOLDER_REGEX.test(found)) {
        findings.push({
          pattern: pattern.nome,
          line: lineAt(content, match.index),
          snippet: snippetAt(content, match.index),
        });
      }
      match = pattern.regex.exec(content);
    }
  }

  return findings;
}

function run() {
  const files = walk(REPO_ROOT);
  const allFindings = [];

  for (const filePath of files) {
    let findings = [];
    try {
      findings = scanFile(filePath);
    } catch {
      continue;
    }

    if (!findings.length) continue;
    const relative = path.relative(REPO_ROOT, filePath);
    for (const finding of findings) {
      allFindings.push({ file: relative, ...finding });
    }
  }

  if (!allFindings.length) {
    console.log("[security:scan] Nenhum segredo hardcoded foi encontrado.");
    return;
  }

  console.error("[security:scan] Possiveis segredos hardcoded encontrados:");
  for (const finding of allFindings) {
    console.error(
      `- ${finding.file}:${finding.line} [${finding.pattern}] ${finding.snippet}`
    );
  }
  process.exitCode = 1;
}

run();
