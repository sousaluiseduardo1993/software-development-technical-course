import { runCommand, fail } from "./hardening-utils.js";

function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function main() {
  const result = runCommand(
    npmCommand(),
    [
      "run",
      "test",
      "--",
      "src/tests/integration/hardening-stress-resilience.test.tsx",
      "src/tests/integration/hardening-stress-real-page.test.tsx",
    ],
    { printOutput: true }
  );

  if (result.code !== 0) {
    fail("Stress tests failed.");
  }

  process.stdout.write("Stress tests passed.\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

