import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, fail, toPosix } from "./hardening-utils.js";

const routerPath = path.resolve(ROOT_DIR, "src/app/routes/AppRouter.tsx");

function assertIncludes(source, pattern, message) {
  if (!pattern.test(source)) fail(message);
}

function main() {
  if (!fs.existsSync(routerPath)) {
    fail("AppRouter.tsx not found.");
  }

  const source = fs.readFileSync(routerPath, "utf8");

  assertIncludes(source, /\blazy\s*\(/, "Route-level lazy loading not found.");
  assertIncludes(source, /<Suspense[^>]*fallback=\{<PageLoader/, "Global Suspense fallback not found.");
  assertIncludes(source, /loadLazyRouteComponent\(/, "Route manifest lazy loader not wired.");

  process.stdout.write(`Route splitting contract OK: ${toPosix(path.relative(ROOT_DIR, routerPath))}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

