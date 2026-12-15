import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const SRC_ROOT = path.resolve(PROJECT_ROOT, "src");
const ALLOWED_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);
const IGNORE_PATH_PARTS = [
  `${path.sep}src${path.sep}theme${path.sep}`,
  `${path.sep}src${path.sep}tests${path.sep}`,
  `${path.sep}src${path.sep}test${path.sep}`,
  `${path.sep}src${path.sep}aula11${path.sep}coverage`,
  `${path.sep}src${path.sep}aula11${path.sep}coverage${path.sep}`,
];

const FORBIDDEN_VISUAL_PATTERNS = [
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
];

function collectFiles(dirPath: string, bucket: string[] = []): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const absolutePath = path.join(dirPath, entry.name);
    if (IGNORE_PATH_PARTS.some((part) => absolutePath.includes(part))) continue;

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

function findLineNumber(source: string, index: number): number {
  return source.slice(0, index).split(/\r?\n/).length;
}

describe("ui system hardcode visual guard", () => {
  it("blocks visual hardcodes outside theme tokens and wrapper contracts", () => {
    const files = collectFiles(SRC_ROOT);
    const violations: Array<{ file: string; token: string; line: number; snippet: string }> = [];

    for (const absolutePath of files) {
      const source = fs.readFileSync(absolutePath, "utf8");

      for (const pattern of FORBIDDEN_VISUAL_PATTERNS) {
        pattern.regex.lastIndex = 0;
        let match: RegExpExecArray | null = pattern.regex.exec(source);

        while (match) {
          violations.push({
            file: path.relative(PROJECT_ROOT, absolutePath).replaceAll("\\", "/"),
            token: pattern.token,
            line: findLineNumber(source, match.index),
            snippet: match[0],
          });
          match = pattern.regex.exec(source);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
