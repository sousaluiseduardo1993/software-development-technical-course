import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const TARGET_ROOTS = [
  path.resolve(PROJECT_ROOT, "src", "app"),
  path.resolve(PROJECT_ROOT, "src", "features"),
];
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);
const ALLOWED_BUTTON_FILES = new Set(["src/shared/ui/system/ActionButton.tsx"]);

function collectFiles(rootDir: string, bucket: string[] = []): string[] {
  if (!fs.existsSync(rootDir)) return bucket;

  const entries = fs.readdirSync(rootDir, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(rootDir, entry.name);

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

describe("ui system action button guard", () => {
  it("blocks direct MUI Button usage outside ActionButton contract", () => {
    const files = TARGET_ROOTS.flatMap((rootDir) => collectFiles(rootDir));
    const violations: string[] = [];

    for (const absolutePath of files) {
      const relativePath = path.relative(PROJECT_ROOT, absolutePath).replaceAll("\\", "/");

      if (ALLOWED_BUTTON_FILES.has(relativePath)) continue;

      const source = fs.readFileSync(absolutePath, "utf8");
      const hasNamedImport =
        /import\s*\{[\s\S]*\bButton\b[\s\S]*\}\s*from\s*["']@mui\/material["'];/m.test(source);
      const hasDirectImport = /from\s*["']@mui\/material\/Button["']/.test(source);
      const hasButtonJsx = /<Button\b/.test(source);

      if (hasNamedImport || hasDirectImport || hasButtonJsx) {
        violations.push(relativePath);
      }
    }

    expect(violations).toEqual([]);
  });
});
