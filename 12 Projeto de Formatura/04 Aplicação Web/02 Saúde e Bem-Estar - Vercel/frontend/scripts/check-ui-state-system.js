import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, collectFiles, fail, toPosix } from "./hardening-utils.js";

const REQUIRED_COMPONENTS = [
  { path: "src/shared/ui/system/LoadingState.tsx", symbol: "LoadingState" },
  { path: "src/shared/ui/system/ErrorState.tsx", symbol: "ErrorState" },
  { path: "src/shared/ui/system/EmptyState.tsx", symbol: "EmptyState" },
  { path: "src/shared/ui/primitives/AppAlert.tsx", symbol: "AppAlert" },
];

const FEATURES_DIR = path.resolve(ROOT_DIR, "src/features");
const PAGE_FILE_PATTERN = /\/pages\/.*Page\.tsx$/;

function includesAny(source, patterns) {
  return patterns.some((pattern) => pattern.test(source));
}

function readSource(absolutePath) {
  return fs.readFileSync(absolutePath, "utf8");
}

function isTestOrDefinition(relativePath) {
  return /(?:^|\/)(?:__tests__|tests?)\//.test(relativePath)
    || /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(relativePath)
    || /\.d\.ts$/.test(relativePath);
}

function main() {
  const violations = [];

  for (const component of REQUIRED_COMPONENTS) {
    if (!fs.existsSync(path.resolve(ROOT_DIR, component.path))) {
      violations.push(`Missing global state component: ${component.path}`);
    }
  }

  const facadePath = path.resolve(ROOT_DIR, "src/shared/components/index.ts");
  if (!fs.existsSync(facadePath)) {
    violations.push("Missing shared components facade.");
  } else {
    const facadeSource = readSource(facadePath);
    for (const { symbol } of REQUIRED_COMPONENTS) {
      if (!new RegExp(`\\b${symbol}\\b`).test(facadeSource)) {
        violations.push(`shared/components facade must export ${symbol}`);
      }
    }
  }

  const pages = collectFiles(FEATURES_DIR, new Set([".tsx"]))
    .filter((entry) => PAGE_FILE_PATTERN.test(toPosix(entry.relativePath)));

  for (const page of pages) {
    const relativePath = toPosix(page.relativePath);
    const pageSource = readSource(page.absolutePath);
    const featureRoot = page.absolutePath.split(`${path.sep}pages${path.sep}`)[0];
    const featureSource = collectFiles(featureRoot, new Set([".ts", ".tsx"]))
      .filter((entry) => !isTestOrDefinition(toPosix(entry.relativePath)))
      .map((entry) => readSource(entry.absolutePath))
      .join("\n");
    const evidenceSource = `${pageSource}\n${featureSource}`;
    const isAsyncPage = includesAny(pageSource, [
      /useQuery/,
      /useMutation/,
      /useAsyncActionController/,
      /use[A-Z][A-Za-z0-9]*(Controller|Insights|Center|Tracker|Settings|Reports|Panel)/,
    ]);
    if (!isAsyncPage) continue;

    const hasLoading = includesAny(evidenceSource, [
      /\bLoadingState\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
      /\bloading\s*=\s*\{[^}]+\}/,
    ]);
    const hasError = includesAny(evidenceSource, [
      /\bErrorState\b/,
      /\bAppAlert\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
      /\berror\s*=\s*\{[^}]+\}/,
    ]);
    const hasEmpty = includesAny(evidenceSource, [
      /\bEmptyState\b/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);
    const hasSuccess = includesAny(evidenceSource, [
      /successMessage/,
      /setSuccess/i,
      /\bnotify\([^\n]*["']success["']/,
    ]);
    const isActionOnlyPage =
      /useAsyncActionController/.test(pageSource)
      && !/\b(?:loading|isLoading)\b/.test(pageSource);
    const requiresEmptyState = includesAny(evidenceSource, [
      /\bEmptyState\b/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);

    const missing = [
      !isActionOnlyPage && !hasLoading ? "loading" : "",
      !isActionOnlyPage && !hasError ? "error" : "",
      requiresEmptyState && !hasEmpty ? "empty" : "",
      !hasSuccess ? "success" : "",
    ].filter(Boolean);

    if (missing.length > 0) {
      violations.push(`${relativePath} missing async states: ${missing.join(", ")}`);
    }
  }

  if (violations.length > 0) {
    fail(`UI state system validation failed:\n- ${violations.join("\n- ")}`);
  }

  process.stdout.write("UI state system validation passed.\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
