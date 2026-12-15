import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, fail, readJson, toPosix } from "./hardening-utils.js";

const DIST_ASSETS_DIR = path.resolve(ROOT_DIR, "dist/assets");
const BASELINE_RELATIVE = "scripts/bundle-baseline.json";
const GROWTH_THRESHOLD = 0.1;

function currentBundleSize() {
  if (!fs.existsSync(DIST_ASSETS_DIR)) {
    fail("dist/assets not found. Run `npm run build` before enforcing bundle budget.");
  }

  return fs
    .readdirSync(DIST_ASSETS_DIR)
    .filter((fileName) => fileName.endsWith(".js"))
    .reduce((acc, fileName) => acc + fs.statSync(path.resolve(DIST_ASSETS_DIR, fileName)).size, 0);
}

function main() {
  const baseline = readJson(BASELINE_RELATIVE);
  if (!baseline || typeof baseline.bundleSize !== "number") {
    fail("Bundle baseline not found or invalid. Run `npm run bundle:baseline` first.");
  }

  if (baseline.bundleSize <= 0) {
    fail("Bundle baseline is zero. Run `npm run bundle:baseline` after a successful build.");
  }

  const current = currentBundleSize();
  const limit = Math.floor(baseline.bundleSize * (1 + GROWTH_THRESHOLD));

  process.stdout.write(`Baseline: ${baseline.bundleSize} bytes\n`);
  process.stdout.write(`Current : ${current} bytes\n`);
  process.stdout.write(`Limit   : ${limit} bytes (+10%)\n`);

  if (current > limit) {
    fail(
      `Bundle budget exceeded: ${current} > ${limit}. Update baseline intentionally with \`npm run bundle:baseline\` if this growth is expected.`
    );
  }

  process.stdout.write(`Bundle budget OK (${toPosix(BASELINE_RELATIVE)}).\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

