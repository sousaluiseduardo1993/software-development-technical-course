import fs from "node:fs";
import path from "node:path";

const PROJECT_ROOT = process.cwd();
const ASSETS_DIR = path.resolve(PROJECT_ROOT, "dist", "assets");
const KB = 1024;

const BUDGETS = Object.freeze([
  { label: "index", pattern: /^index-.*\.js$/, maxKb: 171 },
  { label: "AccountPage", pattern: /^AccountPage-.*\.js$/, maxKb: 36 },
  { label: "AdminPage", pattern: /^AdminPage-.*\.js$/, maxKb: 32 },
  { label: "mui-material", pattern: /^mui-material-.*\.js$/, maxKb: 380 },
  { label: "mui-x-data-grid", pattern: /^mui-x-data-grid-.*\.js$/, maxKb: 456 },
]);

function toKb(value) {
  return value / KB;
}

function formatKb(value) {
  return `${toKb(value).toFixed(2)} KB`;
}

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

if (!fs.existsSync(ASSETS_DIR)) {
  fail(
    `Bundle assets directory not found at "${ASSETS_DIR}". Run "npm run build" before "npm run bundle:check".`
  );
}

const files = fs.readdirSync(ASSETS_DIR).filter((fileName) => fileName.endsWith(".js"));
const failures = [];
const rows = [];

const developmentMockChunks = files.filter((fileName) => /devBypassMock/i.test(fileName));
if (developmentMockChunks.length) {
  failures.push(`Development mock chunk found in production bundle: ${developmentMockChunks.join(", ")}.`);
}

for (const budget of BUDGETS) {
  const match = files.find((fileName) => budget.pattern.test(fileName));
  if (!match) {
    failures.push(`Missing chunk for budget "${budget.label}" (${budget.pattern}).`);
    continue;
  }

  const absolutePath = path.resolve(ASSETS_DIR, match);
  const sizeBytes = fs.statSync(absolutePath).size;
  const limitBytes = budget.maxKb * KB;
  const exceedsLimit = sizeBytes > limitBytes;

  rows.push({
    chunk: match,
    current: formatKb(sizeBytes),
    limit: `${budget.maxKb.toFixed(2)} KB`,
    status: exceedsLimit ? "FAIL" : "OK",
  });

  if (exceedsLimit) {
    failures.push(
      `${budget.label}: ${formatKb(sizeBytes)} exceeds limit ${budget.maxKb.toFixed(2)} KB.`
    );
  }
}

process.stdout.write("\nBundle budgets\n");
for (const row of rows) {
  process.stdout.write(
    `- ${row.status.padEnd(4)} ${row.chunk} | size=${row.current} | limit=${row.limit}\n`
  );
}

if (failures.length) {
  process.stderr.write("\nBundle budget check failed:\n");
  for (const failure of failures) {
    process.stderr.write(`- ${failure}\n`);
  }
  process.exit(1);
}

process.stdout.write("\nBundle budget check passed.\n");
