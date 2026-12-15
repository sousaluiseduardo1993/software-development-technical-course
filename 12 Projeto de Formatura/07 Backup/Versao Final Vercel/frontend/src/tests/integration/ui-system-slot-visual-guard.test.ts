import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const PROJECT_ROOT = process.cwd();
const TARGET_ROOTS = [
  path.resolve(PROJECT_ROOT, "src", "app"),
  path.resolve(PROJECT_ROOT, "src", "features"),
];
const ALLOWED_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);

const FORBIDDEN_VISUAL_KEYS = ["sx", "className", "style"];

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

function findLine(source: string, index: number): number {
  return source.slice(0, index).split(/\r?\n/).length;
}

function findClosingBrace(source: string, openIndex: number): number {
  let depth = 0;
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inTemplate = false;
  let escaping = false;

  for (let index = openIndex; index < source.length; index += 1) {
    const char = source[index];

    if (escaping) {
      escaping = false;
      continue;
    }

    if (char === "\\") {
      escaping = true;
      continue;
    }

    if (!inDoubleQuote && !inTemplate && char === "'") {
      inSingleQuote = !inSingleQuote;
      continue;
    }

    if (!inSingleQuote && !inTemplate && char === '"') {
      inDoubleQuote = !inDoubleQuote;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote && char === "`") {
      inTemplate = !inTemplate;
      continue;
    }

    if (inSingleQuote || inDoubleQuote || inTemplate) {
      continue;
    }

    if (char === "{") {
      depth += 1;
      continue;
    }

    if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }

  return -1;
}

function collectSlotPropBlocks(source: string): Array<{ index: number; content: string }> {
  const blocks: Array<{ index: number; content: string }> = [];
  let cursor = 0;

  while (cursor < source.length) {
    const slotPropsIndex = source.indexOf("slotProps=", cursor);
    if (slotPropsIndex === -1) break;

    const openIndex = source.indexOf("{", slotPropsIndex);
    if (openIndex === -1) break;

    const closeIndex = findClosingBrace(source, openIndex);
    if (closeIndex === -1) break;

    blocks.push({
      index: slotPropsIndex,
      content: source.slice(openIndex, closeIndex + 1),
    });

    cursor = closeIndex + 1;
  }

  return blocks;
}

describe("ui system slot visual guard", () => {
  it("blocks route-level visual slot injection on wrapper slots", () => {
    const files = TARGET_ROOTS.flatMap((rootDir) => collectFiles(rootDir));
    const violations: Array<{
      file: string;
      line: number;
      token: string;
    }> = [];

    for (const filePath of files) {
      const source = fs.readFileSync(filePath, "utf8");
      const slotPropBlocks = collectSlotPropBlocks(source);

      for (const block of slotPropBlocks) {
        const visualKey = FORBIDDEN_VISUAL_KEYS.find((key) =>
          new RegExp(`\\b${key}\\s*:`).test(block.content)
        );

        if (!visualKey) continue;

        violations.push({
          file: path.relative(PROJECT_ROOT, filePath),
          line: findLine(source, block.index),
          token: `slotProps.*.${visualKey}`,
        });
      }
    }

    expect(violations).toEqual([]);
  });
});
