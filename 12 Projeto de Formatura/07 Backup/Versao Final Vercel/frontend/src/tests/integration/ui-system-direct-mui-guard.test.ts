import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const TARGET_ROOT = path.resolve(PROJECT_ROOT, "src");
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);
const TARGET_COMPONENTS = new Set([
  "Button",
  "TextField",
  "Card",
  "Dialog",
  "Snackbar",
  "Alert",
  "Container",
]);
const ALLOWED_EXCEPTION_FILES = new Set([
  "src/shared/ui/primitives/AppAlert.tsx",
  "src/shared/ui/primitives/AppCard.tsx",
  "src/shared/ui/primitives/AppContainer.tsx",
  "src/shared/ui/primitives/AppInput.tsx",
  "src/shared/ui/primitives/AppSnackbar.tsx",
  "src/shared/ui/system/ActionButton.tsx",
  "src/shared/ui/system/DataCard.tsx",
  "src/shared/ui/system/ErrorState.tsx",
  "src/shared/ui/system/FormDialog.tsx",
  "src/shared/ui/system/FormLayout.tsx",
  "src/shared/ui/system/InformativeMobileCard.tsx",
  "src/shared/ui/system/PageContainer.tsx",
  "src/shared/ui/system/SelectableMobileRowCard.tsx",
  "src/tests/integration/ui-system-components.test.tsx",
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

function extractRestrictedNamedImports(source: string): string[] {
  const results: string[] = [];
  const importRegex = /import\s*\{([^}]*)\}\s*from\s*["']@mui\/material["']/g;
  let match: RegExpExecArray | null = null;

  while ((match = importRegex.exec(source)) !== null) {
    const specifiers = (match[1] || "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    for (const specifier of specifiers) {
      const importedName = specifier.split(/\s+as\s+/)[0]?.trim() || "";
      if (TARGET_COMPONENTS.has(importedName)) {
        results.push(importedName);
      }
    }
  }

  return [...new Set(results)];
}

function extractRestrictedSubpathImports(source: string): string[] {
  const matches = source.match(/from\s*["']@mui\/material\/(Button|TextField|Card|Dialog|Snackbar|Alert|Container)["']/g) || [];
  return [...new Set(matches.map((value) => value.split("/").at(-1)?.replace(/["']/g, "") || ""))].filter(Boolean);
}

describe("ui system direct MUI guard", () => {
  it("blocks direct imports of design-system target components outside wrapper internals", () => {
    const files = collectFiles(TARGET_ROOT);
    const violations: Array<{
      file: string;
      imports: string[];
    }> = [];

    for (const filePath of files) {
      const source = fs.readFileSync(filePath, "utf8");
      const relativePath = path.relative(PROJECT_ROOT, filePath).replaceAll("\\", "/");

      if (ALLOWED_EXCEPTION_FILES.has(relativePath)) continue;

      const restrictedNamed = extractRestrictedNamedImports(source);
      const restrictedSubpaths = extractRestrictedSubpathImports(source);
      const restrictedImports = [...new Set([...restrictedNamed, ...restrictedSubpaths])];

      if (!restrictedImports.length) continue;

      violations.push({
        file: relativePath,
        imports: restrictedImports.sort(),
      });
    }

    expect(violations).toEqual([]);
  });
});
