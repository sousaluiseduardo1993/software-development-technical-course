import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, fail, toPosix, writeJson } from "./hardening-utils.js";

const DIST_ASSETS_DIR = path.resolve(ROOT_DIR, "dist/assets");
const BASELINE_PATH = "scripts/bundle-baseline.json";

function toBundleSnapshot() {
  if (!fs.existsSync(DIST_ASSETS_DIR)) {
    fail("dist/assets not found. Run `npm run build` before creating bundle baseline.");
  }

  const files = fs
    .readdirSync(DIST_ASSETS_DIR)
    .filter((fileName) => fileName.endsWith(".js"))
    .map((fileName) => {
      const absolutePath = path.resolve(DIST_ASSETS_DIR, fileName);
      const size = fs.statSync(absolutePath).size;
      return {
        file: fileName,
        size,
      };
    })
    .sort((a, b) => b.size - a.size);

  const bundleSize = files.reduce((acc, item) => acc + item.size, 0);
  return {
    bundleSize,
    generatedAt: new Date().toISOString(),
    unit: "bytes",
    files,
  };
}

function main() {
  const snapshot = toBundleSnapshot();
  const outputPath = writeJson(BASELINE_PATH, snapshot);

  process.stdout.write(`Bundle baseline created: ${toPosix(path.relative(ROOT_DIR, outputPath))}\n`);
  process.stdout.write(`Total JS bundle size: ${snapshot.bundleSize} bytes\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

