import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, collectFiles, fail, toPosix } from "./hardening-utils.js";

const TARGET_ROOT = path.resolve(ROOT_DIR, "src");

const CORE_DS_PREFIXES = Object.freeze([
  "src/shared/ui/",
  "src/theme/",
]);

const CORE_DS_EXACT_ALLOWLIST = new Set([
  "src/types/global/mui.d.ts",
]);

const SX_ALLOWLIST = new Set([
  "src/shared/ui/system/ActionBar.tsx",
  "src/shared/ui/system/AppBox.tsx",
  "src/shared/ui/system/DataCard.tsx",
  "src/shared/ui/system/EmptyState.tsx",
  "src/shared/ui/system/ErrorState.tsx",
  "src/shared/ui/system/FilterBar.tsx",
  "src/shared/ui/system/FormLayout.tsx",
  "src/shared/ui/system/LoadingState.tsx",
  "src/shared/ui/system/MobileActions.tsx",
  "src/shared/ui/system/PageContainer.tsx",
  "src/shared/ui/system/SectionHeader.tsx",
  "src/shared/ui/system/SelectableMobileRowCard.tsx",
]);

const HARDCODE_PATTERNS = Object.freeze([
  {
    token: "hex-color",
    regex: /#[0-9a-fA-F]{3,8}\b/g,
  },
  {
    token: "px-spacing-radius",
    regex:
      /\b(?:margin(?:Top|Right|Bottom|Left|Inline|Block|InlineStart|InlineEnd)?|padding(?:Top|Right|Bottom|Left|Inline|Block|InlineStart|InlineEnd)?|gap|rowGap|columnGap|borderRadius)\s*:\s*["'`][^"'`]*\d+(?:\.\d+)?px[^"'`]*["'`]/g,
  },
  {
    token: "px-transform",
    regex: /\btransform\s*:\s*["'`][^"'`]*translate[XY]?\(-?\d+(?:\.\d+)?px\)[^"'`]*["'`]/g,
  },
]);

function isTestFile(relativePath) {
  return relativePath.includes("/tests/") || relativePath.includes("/test/") || /\.(test|spec)\.(ts|tsx|js|jsx)$/.test(relativePath);
}

function isCoreDesignSystemFile(relativePath) {
  if (CORE_DS_EXACT_ALLOWLIST.has(relativePath)) return true;
  return CORE_DS_PREFIXES.some((prefix) => relativePath.startsWith(prefix));
}

function findLineNumber(source, index) {
  return source.slice(0, index).split(/\r?\n/).length;
}

function main() {
  const files = collectFiles(TARGET_ROOT, new Set([".js", ".jsx", ".ts", ".tsx"]));
  const violations = [];

  for (const file of files) {
    const relativePath = toPosix(file.relativePath);
    if (isTestFile(relativePath)) continue;

    const source = fs.readFileSync(file.absolutePath, "utf8");

    if (!isCoreDesignSystemFile(relativePath) && /from\s*["']@mui\//.test(source)) {
      violations.push(`${relativePath}: direct @mui/* import outside core design system (shared/ui + theme)`);
    }

    if (!SX_ALLOWLIST.has(relativePath) && /\bsx\s*=/.test(source)) {
      violations.push(`${relativePath}: sx usage outside allowlist contract`);
    }

    if (!relativePath.startsWith("src/theme/")) {
      for (const pattern of HARDCODE_PATTERNS) {
        pattern.regex.lastIndex = 0;
        let match = pattern.regex.exec(source);

        while (match) {
          violations.push(
            `${relativePath}:${findLineNumber(source, match.index)} visual hardcode (${pattern.token}) -> ${match[0]}`
          );
          match = pattern.regex.exec(source);
        }
      }
    }
  }

  if (violations.length > 0) {
    fail(`Design system scan failed:\n- ${violations.join("\n- ")}`);
  }

  process.stdout.write("Design system scan passed.\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
