import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC_ROOT = path.resolve(process.cwd(), "src");
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const TEST_FILE_PATTERN = /\.(test|spec)\.(t|j)sx?$/;
const IGNORE_DIR_NAMES = new Set(["tests", "test", "generated"]);

function collectProductionSourceFiles(dir: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_DIR_NAMES.has(entry.name)) continue;
      collectProductionSourceFiles(fullPath, files);
      continue;
    }

    const extension = path.extname(entry.name);
    if (!SOURCE_EXTENSIONS.has(extension)) continue;
    if (TEST_FILE_PATTERN.test(entry.name)) continue;

    files.push(fullPath);
  }

  return files;
}

function getRelativePath(filePath: string): string {
  return path.relative(process.cwd(), filePath).replace(/\\/g, "/");
}

function isApiTypeRestrictedLayer(relativePath: string): boolean {
  return (
    relativePath.includes("/components/") ||
    relativePath.includes("/hooks/") ||
    relativePath.startsWith("src/types/models/")
  );
}

describe("hardening guardrails", () => {
  const sourceFiles = collectProductionSourceFiles(SRC_ROOT);

  it("blocks TypeScript suppression comments in production source", () => {
    const bannedCommentPattern = /@ts-ignore|@ts-nocheck|@ts-expect-error|@ts-check/;

    const offenders = sourceFiles
      .filter((filePath) => bannedCommentPattern.test(fs.readFileSync(filePath, "utf8")))
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks explicit any and local disables for no-explicit-any in production source", () => {
    const explicitAnyPattern =
      /:\s*any\b|<\s*any\s*>|\bArray<\s*any\s*>|\bReadonlyArray<\s*any\s*>|\bas\s+any\b/;
    const eslintDisableAnyPattern = /eslint-disable(?:-next-line|-line)?\s+.*no-explicit-any/;

    const offenders = sourceFiles
      .filter((filePath) => {
        const content = fs.readFileSync(filePath, "utf8");
        return explicitAnyPattern.test(content) || eslintDisableAnyPattern.test(content);
      })
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks weak typing patterns and legacy aliases in production source", () => {
    const weakTypingPatterns = [
      /as\s+unknown\s+as/,
      /Record<\s*string\s*,\s*unknown\s*>/,
      /\[\s*key\s*:\s*string\s*\]\s*:\s*(?:unknown|any)/,
      /\bJsonMap\b/,
      /\b(?:Agenda|Habit|Meal|Workout|Notification)Normalized\b/,
      /\bHydrationState\b/,
    ];

    const offenders = sourceFiles
      .filter((filePath) => {
        const content = fs.readFileSync(filePath, "utf8");
        return weakTypingPatterns.some((pattern) => pattern.test(content));
      })
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks unsafe cast recurrence in production source", () => {
    const unsafeCastPatterns = [
      /JSON\.parse\([^)]*\)\s+as\s+/,
      /\bnull\s+as\s+/,
      /\bundefined\s+as\s+/,
    ];

    const offenders = sourceFiles
      .filter((filePath) => {
        const content = fs.readFileSync(filePath, "utf8");
        return unsafeCastPatterns.some((pattern) => pattern.test(content));
      })
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks api type imports in components, hooks and model layer", () => {
    const apiImportPattern = /from\s+["']@\/types\/api(?:\/[^"']*)?["']/;

    const offenders = sourceFiles
      .filter((filePath) => {
        const relativePath = getRelativePath(filePath);
        if (!isApiTypeRestrictedLayer(relativePath)) return false;
        return apiImportPattern.test(fs.readFileSync(filePath, "utf8"));
      })
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks untyped inline event handlers in production source", () => {
    const untypedInlineEventPattern = /on[A-Z][A-Za-z0-9_]*\s*=\s*{\s*\((event|e)\)\s*=>/;

    const offenders = sourceFiles
      .filter((filePath) => untypedInlineEventPattern.test(fs.readFileSync(filePath, "utf8")))
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });

  it("blocks mojibake markers in production source", () => {
    const mojibakePattern = /(?:\u00C3.|\u00C2.|\u0192|\uFFFD)/;

    const offenders = sourceFiles
      .filter((filePath) => mojibakePattern.test(fs.readFileSync(filePath, "utf8")))
      .map(getRelativePath);

    expect(offenders).toEqual([]);
  });
});
