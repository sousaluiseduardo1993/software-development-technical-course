import path from "node:path";
import { fail, ROOT_DIR, runCommand } from "./hardening-utils.js";

function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function nodeCommand() {
  return process.platform === "win32" ? "node.exe" : "node";
}

function runNpm(args) {
  const result = runCommand(npmCommand(), args, {
    printOutput: true,
  });

  if (result.code !== 0) {
    fail(`Quality auto-fix command failed: npm ${args.join(" ")}`);
  }
}

function runCleanupFix() {
  const result = runCommand(nodeCommand(), [path.resolve(ROOT_DIR, "scripts", "check-cleanup.js"), "--fix"], {
    printOutput: true,
  });

  if (result.code !== 0) {
    fail("Quality auto-fix command failed: cleanup --fix");
  }
}

function main() {
  runNpm(["run", "lint", "--", "--fix"]);
  runCleanupFix();

  // Re-run full gates after corrective actions to keep the loop deterministic.
  runNpm(["run", "typecheck"]);
  runNpm(["run", "lint"]);
  runNpm(["run", "test"]);
  runNpm(["run", "build"]);

  process.stdout.write("Quality auto-fix pipeline completed (lint --fix + cleanup --fix + full recheck).\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
