import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const ROOT_DIR = process.cwd();
export const HARDENING_DIR = path.resolve(ROOT_DIR, ".hardening");
export const HARDENING_SCHEMA_VERSION = "1.0.0";

let commandObserver = null;

export function nowIso() {
  return new Date().toISOString();
}

export function getHardeningRunId() {
  const rawValue = String(process.env.HARDENING_RUN_ID || "").trim();
  return rawValue || "manual";
}

export function toPosix(filePath) {
  return String(filePath || "").replaceAll("\\", "/");
}

export function ensureHardeningDir() {
  fs.mkdirSync(HARDENING_DIR, { recursive: true });
  return HARDENING_DIR;
}

export function writeJson(relativePath, value) {
  ensureHardeningDir();
  const absolutePath = path.resolve(ROOT_DIR, relativePath);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  return absolutePath;
}

export function readJson(relativePath, fallback = null) {
  const absolutePath = path.resolve(ROOT_DIR, relativePath);
  if (!fs.existsSync(absolutePath)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(absolutePath, "utf8"));
  } catch {
    return fallback;
  }
}

export function fail(message, code = 1) {
  throw Object.assign(new Error(message), { exitCode: code });
}

export function setCommandObserver(observer) {
  commandObserver = typeof observer === "function" ? observer : null;
}

export function runCommand(command, args = [], options = {}) {
  const isWindowsCmd = process.platform === "win32" && /\.(cmd|bat)$/i.test(command);
  const useShell = typeof options.shell === "boolean" ? options.shell : isWindowsCmd;
  const commandLine = useShell ? [command, ...args].join(" ") : command;
  const spawnArgs = useShell ? [] : args;
  const startedAt = Date.now();
  const startedAtIso = nowIso();

  const result = spawnSync(commandLine, spawnArgs, {
    cwd: options.cwd || ROOT_DIR,
    shell: useShell,
    encoding: "utf8",
    env: {
      ...process.env,
      ...(options.env || {}),
    },
    maxBuffer: 10 * 1024 * 1024,
  });

  const stdout = String(result.stdout || "");
  const stderr = String(result.stderr || "");
  const combined = `${stdout}${stderr}`;
  const endedAt = Date.now();
  const endedAtIso = nowIso();
  const durationMs = Math.max(0, endedAt - startedAt);

  if (options.printOutput !== false) {
    if (stdout.trim()) process.stdout.write(stdout);
    if (stderr.trim()) process.stderr.write(stderr);
  }

  const payload = {
    command,
    args: [...args],
    commandLine: useShell ? commandLine : `${command} ${args.join(" ")}`.trim(),
    cwd: options.cwd || ROOT_DIR,
    startedAt: startedAtIso,
    endedAt: endedAtIso,
    durationMs,
    code: typeof result.status === "number" ? result.status : 1,
    stdout,
    stderr,
    combined,
    error: result.error || null,
  };

  if (commandObserver) {
    try {
      commandObserver({
        command: payload.command,
        args: payload.args,
        commandLine: payload.commandLine,
        cwd: payload.cwd,
        startedAt: payload.startedAt,
        endedAt: payload.endedAt,
        durationMs: payload.durationMs,
        code: payload.code,
      });
    } catch {
      // Ignore observer failures to avoid masking command execution outcomes.
    }
  }

  return payload;
}

export function assertCommand(command, args = [], options = {}) {
  const result = runCommand(command, args, options);
  if (result.code !== 0) {
    fail(`Command failed: ${command} ${args.join(" ")}`);
  }
  return result;
}

export function collectFiles(rootDir, allowedExtensions = new Set([".ts", ".tsx", ".js", ".jsx"])) {
  const bucket = [];

  function walk(dirPath) {
    if (!fs.existsSync(dirPath)) return;

    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const absolutePath = path.join(dirPath, entry.name);
      const relativePath = toPosix(path.relative(ROOT_DIR, absolutePath));

      if (entry.isDirectory()) {
        if (
          entry.name === "node_modules" ||
          entry.name === "dist" ||
          entry.name === "coverage" ||
          entry.name === ".hardening"
        ) {
          continue;
        }
        walk(absolutePath);
        continue;
      }

      if (!allowedExtensions.has(path.extname(entry.name).toLowerCase())) {
        continue;
      }

      bucket.push({
        absolutePath,
        relativePath,
      });
    }
  }

  walk(rootDir);
  return bucket.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

export function countSourceLines(source) {
  return String(source || "").split(/\r?\n/).length;
}

export function logPhase(message) {
  process.stdout.write(`[hardening] ${message}\n`);
}

