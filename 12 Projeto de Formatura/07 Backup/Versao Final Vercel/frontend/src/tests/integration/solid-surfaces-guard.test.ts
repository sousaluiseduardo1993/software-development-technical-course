import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC_ROOT = path.resolve(process.cwd(), "src");
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".css"]);
const IGNORE_PATH_PARTS = [
  `${path.sep}src${path.sep}tests${path.sep}`,
  `${path.sep}src${path.sep}aula11${path.sep}coverage`,
  `${path.sep}src${path.sep}aula11${path.sep}coverage${path.sep}`,
];

const FORBIDDEN_PATTERNS = [
  { name: "transparent", regex: /\btransparent\b/gi },
  { name: "rgba()", regex: /\brgba\s*\(/gi },
  { name: "hsla()", regex: /\bhsla\s*\(/gi },
  { name: "alpha()", regex: /\balpha\s*\(/gi },
  { name: "rgb() alpha channel", regex: /\brgb\s*\([^)]*\/[^)]*\)/gi },
  { name: "opacity", regex: /\bopacity\b\s*:/gi },
  { name: "backdrop-filter", regex: /\bbackdrop-filter\b\s*:/gi },
  { name: "backdropFilter", regex: /\bbackdropFilter\b\s*:/gi },
  { name: "WebkitBackdropFilter", regex: /\bWebkitBackdropFilter\b\s*:/gi },
];

const ALLOWED_PATTERN_COUNTS = new Map<string, number>([
  ["src/features/auth/components/forms/LoginForm.tsx::transparent", 1],
  ["src/features/auth/components/layout/AuthPageFrame.tsx::transparent", 4],
  ["src/features/auth/components/layout/AuthSidePanel.tsx::transparent", 2],
  ["src/features/auth/components/layout/AuthSidePanel.tsx::opacity", 2],
  ["src/features/dashboard-shell/components/dashboardStyleUtils.ts::transparent", 1],
  ["src/features/marketing/pages/landing/components/LandingHero.tsx::transparent", 1],
  ["src/features/marketing/pages/landing/components/landingStyles.ts::transparent", 1],
  ["src/shared/ui/public/publicUi.ts::transparent", 2],
  ["src/shared/ui/public/publicUi.ts::backdropFilter", 1],
  ["src/shared/ui/public/publicUi.ts::WebkitBackdropFilter", 1],
  ["src/shared/ui/system/FormDialog.tsx::transparent", 1],
  ["src/theme/componentOverrides.ts::transparent", 5],
  ["src/theme/componentOverrides.ts::opacity", 6],
  ["src/theme/createGlobalStyles.ts::transparent", 8],
  ["src/theme/createGlobalStyles.ts::opacity", 2],
  ["src/theme/tokens.ts::transparent", 25],
  ["src/theme/tokens.ts::opacity", 1],
]);

function collectFiles(dirPath: string, bucket: string[] = []): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_PATH_PARTS.some((segment) => absolutePath.includes(segment))) continue;
      collectFiles(absolutePath, bucket);
      continue;
    }

    const extension = path.extname(entry.name).toLowerCase();
    if (ALLOWED_EXTENSIONS.has(extension)) {
      bucket.push(absolutePath);
    }
  }

  return bucket;
}

function findLineNumber(source: string, charIndex: number): number {
  return source.slice(0, charIndex).split(/\r?\n/).length;
}

describe("solid surfaces guard", () => {
  it("blocks reintroduction beyond documented transparency budgets", () => {
    const files = collectFiles(SRC_ROOT);
    const violations: Array<{
      file: string;
      line: number;
      token: string;
      snippet: string;
    }> = [];

    for (const filePath of files) {
      const source = fs.readFileSync(filePath, "utf8");
      const relativePath = path.relative(process.cwd(), filePath).replaceAll("\\", "/");

      for (const pattern of FORBIDDEN_PATTERNS) {
        pattern.regex.lastIndex = 0;
        const matches = Array.from(source.matchAll(pattern.regex));
        const allowedCount = ALLOWED_PATTERN_COUNTS.get(`${relativePath}::${pattern.name}`) || 0;
        if (matches.length <= allowedCount) continue;
        const match = matches[allowedCount];
        if (!match || match.index == null) continue;

        violations.push({
          file: relativePath,
          line: findLineNumber(source, match.index),
          token: pattern.name,
          snippet: match[0],
        });
      }
    }

    expect(violations).toEqual([]);
  });
});
