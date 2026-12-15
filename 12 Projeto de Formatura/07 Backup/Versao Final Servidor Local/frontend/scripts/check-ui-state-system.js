import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, collectFiles, fail, toPosix } from "./hardening-utils.js";

const REQUIRED_COMPONENTS = [
  "src/shared/ui/system/AppLoading.tsx",
  "src/shared/ui/system/AppError.tsx",
  "src/shared/ui/system/AppEmpty.tsx",
  "src/shared/ui/system/AppSuccess.tsx",
];

const FEATURES_DIR = path.resolve(ROOT_DIR, "src/features");
const PAGE_FILE_PATTERN = /\/pages\/.*Page\.tsx$/;

function includesAny(source, patterns) {
  return patterns.some((pattern) => pattern.test(source));
}

function findControllerPath(pageRelativePath) {
  const controllerGuess = pageRelativePath
    .replace("/pages/", "/hooks/")
    .replace(/Page\.tsx$/, "PageController.ts");
  const controllerWithUsePrefix = controllerGuess.replace(
    /\/([^/]+)PageController\.ts$/,
    "/use$1PageController.ts"
  );

  for (const candidate of [controllerGuess, controllerWithUsePrefix]) {
    const absolute = path.resolve(ROOT_DIR, candidate);
    if (fs.existsSync(absolute)) {
      return candidate;
    }
  }

  return "";
}

function pageHasSuccessEvidence(pageSource, pageRelativePath) {
  const directSuccess = includesAny(pageSource, [
    /\bAppSuccess\b/,
    /successMessage/,
    /setSuccess/i,
    /\bnotify\([^\n]*["']success["']/,
  ]);

  if (directSuccess) return true;

  const controllerPath = findControllerPath(pageRelativePath);
  if (!controllerPath) return false;

  const controllerSource = fs.readFileSync(path.resolve(ROOT_DIR, controllerPath), "utf8");
  return includesAny(controllerSource, [
    /\bnotify\([^\n]*["']success["']/,
    /successMessage/,
    /setSuccess/i,
  ]);
}

function isAsyncPage(pageSource) {
  return includesAny(pageSource, [
    /useQuery/,
    /useMutation/,
    /useAsyncActionController/,
    /use[A-Z][A-Za-z0-9]*(Controller|Center|Tracker|Settings|Reports|Panel)/,
  ]);
}

function main() {
  const violations = [];

  for (const relativePath of REQUIRED_COMPONENTS) {
    if (!fs.existsSync(path.resolve(ROOT_DIR, relativePath))) {
      violations.push(`Missing global state component: ${relativePath}`);
    }
  }

  const facadePath = path.resolve(ROOT_DIR, "src/shared/components/index.ts");
  if (!fs.existsSync(facadePath)) {
    violations.push("Missing shared components facade.");
  } else {
    const facadeSource = fs.readFileSync(facadePath, "utf8");
    for (const symbol of ["AppLoading", "AppError", "AppEmpty", "AppSuccess"]) {
      if (!new RegExp(`\\b${symbol}\\b`).test(facadeSource)) {
        violations.push(`shared/components facade must export ${symbol}`);
      }
    }
  }

  const pages = collectFiles(FEATURES_DIR, new Set([".tsx"]))
    .map((entry) => toPosix(entry.relativePath))
    .filter((relativePath) => PAGE_FILE_PATTERN.test(relativePath));

  for (const relativePath of pages) {
    const absolutePath = path.resolve(ROOT_DIR, relativePath);
    const pageSource = fs.readFileSync(absolutePath, "utf8");

    if (!isAsyncPage(pageSource)) {
      continue;
    }

    const hasLoading = includesAny(pageSource, [
      /\bAppLoading\b/,
      /\bLoadingState\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);

    const hasError = includesAny(pageSource, [
      /\bAppError\b/,
      /\bErrorState\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);

    const hasEmpty = includesAny(pageSource, [
      /\bAppEmpty\b/,
      /\bEmptyState\b/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);

    const hasSuccess = pageHasSuccessEvidence(pageSource, relativePath);

    if (!hasLoading || !hasError || !hasEmpty || !hasSuccess) {
      const missing = [
        !hasLoading ? "loading" : "",
        !hasError ? "error" : "",
        !hasEmpty ? "empty" : "",
        !hasSuccess ? "success" : "",
      ].filter(Boolean);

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
