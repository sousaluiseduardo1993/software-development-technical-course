import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const TARGET_ROOT = path.resolve(PROJECT_ROOT, "src");
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);
const SX_ALLOWLIST = new Set([
  "src/shared/ui/system/ActionBar.tsx",
  "src/shared/ui/system/AppBox.tsx",
  "src/shared/ui/system/DataCard.tsx",
  "src/shared/ui/system/EmptyState.tsx",
  "src/shared/ui/system/ErrorState.tsx",
  "src/shared/ui/system/FilterBar.tsx",
  "src/shared/ui/system/FormLayout.tsx",
  "src/shared/ui/system/InformativeMobileCard.tsx",
  "src/shared/ui/system/LoadingState.tsx",
  "src/shared/ui/system/MobileActions.tsx",
  "src/shared/ui/system/PageContainer.tsx",
  "src/shared/ui/system/SectionHeader.tsx",
  "src/shared/ui/system/SelectableMobileRowCard.tsx",
]);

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

describe("ui system sx usage guard", () => {
  it("blocks sx usage outside wrapper internals and documented exceptions", () => {
    const files = collectFiles(TARGET_ROOT);
    const violations: string[] = [];

    for (const absolutePath of files) {
      const relativePath = path.relative(PROJECT_ROOT, absolutePath).replaceAll("\\", "/");
      if (relativePath.includes("/tests/") || relativePath.includes("/test/")) continue;
      if (relativePath.includes("/aula11/coverage/")) continue;
      if (SX_ALLOWLIST.has(relativePath)) continue;

      const source = fs.readFileSync(absolutePath, "utf8");
      if (/\bsx\s*=/.test(source)) {
        violations.push(relativePath);
      }
    }

    expect(violations).toEqual([]);
  });
});

