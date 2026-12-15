import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const TARGET_ROOT = path.resolve(PROJECT_ROOT, "src");
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);
const ALLOWED_INTERNAL_PREFIX = "src/shared/ui/";
const ALLOWED_FACADE_INDEX = "src/shared/components/index.ts";

function collectFiles(dirPath: string, bucket: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return bucket;

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectFiles(absolutePath, bucket);
      continue;
    }

    if (ALLOWED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      bucket.push(absolutePath);
    }
  }

  return bucket;
}

describe("ui system facade import guard", () => {
  it("blocks direct shared/ui/system imports outside shared/ui internals and tests", () => {
    const files = collectFiles(TARGET_ROOT);
    const violations: string[] = [];

    for (const absolutePath of files) {
      const relativePath = path.relative(PROJECT_ROOT, absolutePath).replaceAll("\\", "/");

      if (relativePath.includes("/tests/") || relativePath.includes("/test/")) continue;
      if (relativePath.startsWith(ALLOWED_INTERNAL_PREFIX)) continue;
      if (relativePath === ALLOWED_FACADE_INDEX) continue;

      const source = fs.readFileSync(absolutePath, "utf8");
      const hasRestrictedImport =
        /from\s*["']@\/shared\/ui\/system["']/.test(source) ||
        /from\s*["']@\/shared\/ui\/system\//.test(source);

      if (hasRestrictedImport) {
        violations.push(relativePath);
      }
    }

    expect(violations).toEqual([]);
  });
});
