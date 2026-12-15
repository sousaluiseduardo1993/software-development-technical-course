import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import {
  HARDENING_SCHEMA_VERSION,
  ROOT_DIR,
  collectFiles,
  countSourceLines,
  ensureHardeningDir,
  getHardeningRunId,
  nowIso,
  runCommand,
  toPosix,
  writeJson,
} from "./hardening-utils.js";

const SRC_DIR = path.resolve(ROOT_DIR, "src");
const REQUIRED_BREAKPOINTS = [320, 768, 1024, 1440];
const CRITICAL_AUDIT_KEYS = Object.freeze([
  "invalidUseEffects",
  "apiWithoutProtection",
  "uxStateGaps",
  "layoutBreakpointsIssues",
]);

function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function npxCommand() {
  return process.platform === "win32" ? "npx.cmd" : "npx";
}

function isTestFile(relativePath) {
  return /(^|\/)src\/(tests?|test)\//.test(relativePath) || /\.(test|spec)\.(ts|tsx|js|jsx)$/.test(relativePath);
}

function isDefinitionFile(relativePath) {
  return /\.d\.ts$/.test(relativePath);
}

function readText(absolutePath) {
  return fs.readFileSync(absolutePath, "utf8");
}

function uniqueSorted(values) {
  return [...new Set(values.map((item) => String(item || "").trim()).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  );
}

function findLineNumberByOffset(source, offset) {
  return source.slice(0, Math.max(0, offset)).split(/\r?\n/).length;
}

function findPatternLineNumbers(source, pattern) {
  const matches = [];
  const regex = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  let hit = regex.exec(source);
  while (hit) {
    matches.push(findLineNumberByOffset(source, hit.index));
    hit = regex.exec(source);
  }
  return matches;
}

function findLineNumberByPattern(source, pattern) {
  const regex = new RegExp(pattern.source, pattern.flags.replace("g", ""));
  const hit = regex.exec(source);
  if (!hit) return 1;
  return findLineNumberByOffset(source, hit.index);
}

function runTypecheckCount() {
  const result = runCommand(npmCommand(), ["run", "typecheck", "--", "--pretty", "false"], {
    printOutput: false,
  });

  const matches = result.combined.match(/error TS\d+:/g);
  if (!matches) return 0;
  return matches.length;
}

function runLintWarningCount() {
  const result = runCommand(npxCommand(), ["eslint", ".", "-f", "json"], {
    printOutput: false,
  });

  try {
    const payload = JSON.parse(result.stdout || "[]");
    return payload.reduce((acc, entry) => acc + Number(entry.warningCount || 0), 0);
  } catch {
    const matches = result.combined.match(/warning/gi);
    return matches ? matches.length : 0;
  }
}

function parseSource(absolutePath, sourceText) {
  const scriptKind = absolutePath.endsWith(".tsx")
    ? ts.ScriptKind.TSX
    : absolutePath.endsWith(".jsx")
      ? ts.ScriptKind.JSX
      : ts.ScriptKind.TS;

  return ts.createSourceFile(absolutePath, sourceText, ts.ScriptTarget.Latest, true, scriptKind);
}

function extractAuditSignals() {
  const files = collectFiles(SRC_DIR, new Set([".ts", ".tsx", ".js", ".jsx"]));

  const heavyComponents = [];
  const invalidUseEffects = [];
  const unstablePropHits = [];
  const directFetchHits = [];

  const unstablePropNames = new Set([
    "onClick",
    "onChange",
    "onSubmit",
    "onClose",
    "onConfirm",
    "renderMobileCard",
    "renderMobileBulkActions",
    "table",
    "filterBarProps",
    "dialogProps",
    "actions",
    "slotProps",
    "direction",
    "alignItems",
  ]);

  for (const file of files) {
    if (isTestFile(file.relativePath) || isDefinitionFile(file.relativePath)) {
      continue;
    }

    const source = readText(file.absolutePath);
    const sourceLines = countSourceLines(source);

    if (file.relativePath.endsWith(".tsx") && sourceLines > 200) {
      heavyComponents.push(file.relativePath);
    }

    if (!file.relativePath.endsWith("src/services/api/adapters/httpAdapter.ts")) {
      const fetchLines = findPatternLineNumbers(source, /\bfetch\s*\(/g);
      for (const line of fetchLines) {
        directFetchHits.push({
          file: file.relativePath,
          line,
        });
      }
    }

    const sf = parseSource(file.absolutePath, source);

    function visit(node) {
      if (ts.isCallExpression(node)) {
        const expression = node.expression;
        const callName = ts.isIdentifier(expression)
          ? expression.text
          : ts.isPropertyAccessExpression(expression) && ts.isIdentifier(expression.name)
            ? expression.name.text
            : "";

        if (callName === "useEffect" || callName === "useLayoutEffect") {
          const args = node.arguments;
          if (args.length < 2) {
            const loc = sf.getLineAndCharacterOfPosition(node.getStart());
            invalidUseEffects.push(`${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} ${callName} sem deps array`);
          } else {
            const depsArg = args[1];
            if (!ts.isArrayLiteralExpression(depsArg)) {
              const loc = sf.getLineAndCharacterOfPosition(depsArg.getStart());
              invalidUseEffects.push(`${toPosix(path.relative(ROOT_DIR, file.absolutePath))}:${loc.line + 1} ${callName} deps não-array`);
            }
          }
        }
      }

      if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
        const tagNameNode = node.tagName;
        const tagName = ts.isIdentifier(tagNameNode)
          ? tagNameNode.text
          : ts.isPropertyAccessExpression(tagNameNode) && ts.isIdentifier(tagNameNode.name)
            ? tagNameNode.name.text
            : "";

        if (tagName && /^[A-Z]/.test(tagName)) {
          for (const attr of node.attributes.properties) {
            if (!ts.isJsxAttribute(attr) || !attr.initializer || !ts.isJsxExpression(attr.initializer)) {
              continue;
            }
            const expr = attr.initializer.expression;
            if (!expr) continue;

            const isUnstableExpr =
              ts.isArrowFunction(expr) ||
              ts.isFunctionExpression(expr) ||
              ts.isObjectLiteralExpression(expr) ||
              ts.isArrayLiteralExpression(expr) ||
              ts.isNewExpression(expr);

            if (!isUnstableExpr) continue;

            const propName = attr.name.text;
            const isLikelyUnstableProp = unstablePropNames.has(propName) || propName.startsWith("on");
            if (!isLikelyUnstableProp) continue;

            const loc = sf.getLineAndCharacterOfPosition(expr.getStart());
            unstablePropHits.push({
              file: toPosix(path.relative(ROOT_DIR, file.absolutePath)),
              line: loc.line + 1,
              component: tagName,
              prop: propName,
            });
          }
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sf);
  }

  const unstableCountByFile = unstablePropHits.reduce((acc, item) => {
    acc.set(item.file, (acc.get(item.file) || 0) + 1);
    return acc;
  }, new Map());

  const unnecessaryRerenders = unstablePropHits
    .map((item) => ({
      ...item,
      fileScore: unstableCountByFile.get(item.file) || 0,
    }))
    .sort((a, b) => {
      if (b.fileScore !== a.fileScore) return b.fileScore - a.fileScore;
      if (a.file !== b.file) return a.file.localeCompare(b.file);
      if (a.line !== b.line) return a.line - b.line;
      if (a.prop !== b.prop) return a.prop.localeCompare(b.prop);
      return a.component.localeCompare(b.component);
    })
    .slice(0, 20)
    .map(
      (item) =>
        `${item.file}:${item.line} prop instavel "${item.prop}" em <${item.component}> (heuristica, arquivo=${item.fileScore})`
    );

  const apiWithoutProtection = directFetchHits
    .sort((a, b) => {
      if (a.file !== b.file) return a.file.localeCompare(b.file);
      return a.line - b.line;
    })
    .map((item) => `${item.file}:${item.line} fetch direto fora do adapter padronizado`);

  const httpAdapterPath = path.resolve(ROOT_DIR, "src/services/api/adapters/httpAdapter.ts");
  if (fs.existsSync(httpAdapterPath)) {
    const adapterSource = readText(httpAdapterPath);
    const downloadStart = adapterSource.indexOf("async function download");
    const downloadChunk = downloadStart >= 0 ? adapterSource.slice(downloadStart, downloadStart + 2500) : "";
    const adapterRelative = toPosix(path.relative(ROOT_DIR, httpAdapterPath));
    const downloadLine = findLineNumberByPattern(adapterSource, /async function download/);

    if (downloadChunk) {
      if (!downloadChunk.includes("AbortController") || !downloadChunk.includes("setTimeout")) {
        apiWithoutProtection.push(
          `${adapterRelative}:${downloadLine} download() sem timeout explicito`
        );
      }
      if (!downloadChunk.includes("try {") || !downloadChunk.includes("catch")) {
        apiWithoutProtection.push(
          `${adapterRelative}:${downloadLine} download() sem try/catch padronizado`
        );
      }
    }
  }

  return {
    heavyComponents: uniqueSorted(heavyComponents),
    unnecessaryRerenders: uniqueSorted(unnecessaryRerenders),
    invalidUseEffects: uniqueSorted(invalidUseEffects),
    apiWithoutProtection: uniqueSorted(apiWithoutProtection),
  };
}

function extractUxStateGaps() {
  const gaps = [];
  const PAGE_FILE_PATTERN = /\/pages\/.*Page\.tsx$/;
  const requiredGlobalComponents = [
    { path: "src/shared/ui/system/LoadingState.tsx", exportName: "LoadingState" },
    { path: "src/shared/ui/system/ErrorState.tsx", exportName: "ErrorState" },
    { path: "src/shared/ui/system/EmptyState.tsx", exportName: "EmptyState" },
    { path: "src/shared/ui/primitives/AppAlert.tsx", exportName: "AppAlert" },
  ];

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
        return absolute;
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

    const controllerSource = readText(controllerPath);
    return includesAny(controllerSource, [
      /\bnotify\([^\n]*["']success["']/,
      /successMessage/,
      /setSuccess/i,
    ]);
  }

  for (const component of requiredGlobalComponents) {
    const absolutePath = path.resolve(ROOT_DIR, component.path);
    if (!fs.existsSync(absolutePath)) {
      gaps.push(`${component.path}:1 componente global ausente`);
    }
  }

  const facadePath = path.resolve(ROOT_DIR, "src/shared/components/index.ts");
  if (fs.existsSync(facadePath)) {
    const facadeSource = readText(facadePath);
    const facadeRelative = toPosix(path.relative(ROOT_DIR, facadePath));
    for (const { exportName } of requiredGlobalComponents) {
      if (!new RegExp(`\\b${exportName}\\b`).test(facadeSource)) {
        gaps.push(`${facadeRelative}:1 fachada shared/components sem export de ${exportName}`);
      }
    }
  } else {
    gaps.push("src/shared/components/index.ts:1 fachada shared/components ausente");
  }

  const pageFiles = collectFiles(path.resolve(ROOT_DIR, "src/features"), new Set([".tsx"]))
    .filter((item) => PAGE_FILE_PATTERN.test(item.relativePath));

  for (const page of pageFiles) {
    const source = readText(page.absolutePath);
    const featureRoot = page.absolutePath.split(`${path.sep}pages${path.sep}`)[0];
    const featureSource = collectFiles(featureRoot, new Set([".ts", ".tsx"]))
      .filter((item) => !isTestFile(item.relativePath) && !isDefinitionFile(item.relativePath))
      .map((item) => readText(item.absolutePath))
      .join("\n");
    const evidenceSource = `${source}\n${featureSource}`;
    const isAsyncPage =
      /use[A-Z][A-Za-z0-9]*(Controller|Insights|Tracker|Center|Settings|Reports|Panel)/.test(source) ||
      /useQuery|useMutation|useAsyncActionController/.test(source);

    if (!isAsyncPage) continue;

    const hasLoading = includesAny(evidenceSource, [
      /\bAppLoading\b/,
      /\bLoadingState\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
      /\bloading\s*=\s*\{[^}]+\}/,
    ]);
    const hasError = includesAny(evidenceSource, [
      /\bAppError\b/,
      /\bErrorState\b/,
      /\bAppAlert\b/,
      /DashboardStatusAlerts/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
      /\berror\s*=\s*\{[^}]+\}/,
    ]);
    const hasEmpty = includesAny(evidenceSource, [
      /\bAppEmpty\b/,
      /\bEmptyState\b/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);
    const hasSuccess = pageHasSuccessEvidence(evidenceSource, page.relativePath);
    const isActionOnlyPage =
      /useAsyncActionController/.test(source) &&
      !/\b(?:loading|isLoading)\b/.test(source);
    const requiresEmptyState = includesAny(evidenceSource, [
      /\bEmptyState\b/,
      /EntityListCard/,
      /ResponsiveTable/,
      /NotificationsListCard/,
    ]);

    if (
      (!isActionOnlyPage && (!hasLoading || !hasError)) ||
      (requiresEmptyState && !hasEmpty) ||
      !hasSuccess
    ) {
      const missing = [
        !isActionOnlyPage && !hasLoading ? "loading" : "",
        !isActionOnlyPage && !hasError ? "erro" : "",
        requiresEmptyState && !hasEmpty ? "vazio" : "",
        !hasSuccess ? "sucesso" : "",
      ].filter(Boolean);

      gaps.push(`${page.relativePath}:1 estados async ausentes [${missing.join(", ")}]`);
    }
  }

  return uniqueSorted(gaps);
}

function extractLayoutBreakpointIssues() {
  const issues = [];

  const testsRoot = path.resolve(ROOT_DIR, "src/tests");
  const testFiles = collectFiles(testsRoot, new Set([".ts", ".tsx", ".js", ".jsx"]));
  const observedWidths = new Set();

  for (const testFile of testFiles) {
    const source = readText(testFile.absolutePath);
    for (const requiredWidth of REQUIRED_BREAKPOINTS) {
      const pattern = new RegExp(
        `\\bwidth\\s*:\\s*${requiredWidth}\\b|setViewport\\s*\\(\\s*${requiredWidth}\\s*,|installMatchMedia\\s*\\(\\s*${requiredWidth}\\s*\\)|\\b${requiredWidth}px\\b|\\b${requiredWidth}\\b`
      );
      if (pattern.test(source)) {
        observedWidths.add(requiredWidth);
      }
    }
  }

  for (const requiredWidth of REQUIRED_BREAKPOINTS) {
    if (!observedWidths.has(requiredWidth)) {
      issues.push(`src/tests:1 sem validacao de largura obrigatoria em testes: ${requiredWidth}px`);
    }
  }

  const globalStylesPath = path.resolve(ROOT_DIR, "src/theme/createGlobalStyles.ts");
  if (fs.existsSync(globalStylesPath)) {
    const source = readText(globalStylesPath);
    for (const legacyWidth of [600, 900, 1200, 1536]) {
      const legacyPattern = new RegExp(
        `(?:max-width|min-width)\\s*:\\s*(?<!\\d)${legacyWidth}(?!\\d)(?:\\.\\d+)?px|@media\\s*\\([^)]*(?<!\\d)${legacyWidth}(?!\\d)(?:\\.\\d+)?px[^)]*\\)`
      );
      if (legacyPattern.test(source)) {
        const line = findLineNumberByPattern(source, legacyPattern);
        issues.push(`src/theme/createGlobalStyles.ts:${line} breakpoint legado identificado: ${legacyWidth}px`);
      }
    }
  }

  const tokensPath = path.resolve(ROOT_DIR, "src/theme/tokens.ts");
  if (fs.existsSync(tokensPath)) {
    const source = readText(tokensPath);
    if (!source.includes("RESPONSIVE_MIN_WIDTH = 320")) {
      issues.push("src/theme/tokens.ts:1 token responsivo minimo de 320px nao encontrado");
    }
  }

  return uniqueSorted(issues);
}

function buildPrioritizedImpact(report) {
  const items = [
    {
      priority: 1,
      area: "Design System Enforcement",
      impact: report.apiWithoutProtection.length + report.uxStateGaps.length,
      details: [
        ...report.uxStateGaps.slice(0, 4),
        ...report.apiWithoutProtection.slice(0, 2),
      ],
    },
    {
      priority: 2,
      area: "Determinismo e Re-render",
      impact: report.unnecessaryRerenders.length + report.invalidUseEffects.length,
      details: [
        ...report.unnecessaryRerenders.slice(0, 4),
        ...report.invalidUseEffects.slice(0, 2),
      ],
    },
    {
      priority: 3,
      area: "Responsividade",
      impact: report.layoutBreakpointsIssues.length,
      details: report.layoutBreakpointsIssues.slice(0, 6),
    },
    {
      priority: 4,
      area: "Componentes Pesados",
      impact: report.heavyComponents.length,
      details: report.heavyComponents.slice(0, 6),
    },
  ];

  return items;
}

function assertAuditReportShape(report) {
  if (!report || typeof report !== "object") {
    throw new Error("Audit report invalid: report object is required.");
  }

  if (typeof report.typescriptErrors !== "number") {
    throw new Error("Audit report invalid: typescriptErrors must be a number.");
  }

  if (typeof report.lintWarnings !== "number") {
    throw new Error("Audit report invalid: lintWarnings must be a number.");
  }

  for (const keyName of [
    "heavyComponents",
    "unnecessaryRerenders",
    "invalidUseEffects",
    "apiWithoutProtection",
    "uxStateGaps",
    "layoutBreakpointsIssues",
  ]) {
    if (!Array.isArray(report[keyName])) {
      throw new Error(`Audit report invalid: ${keyName} must be an array.`);
    }
  }
}

function main() {
  ensureHardeningDir();
  const runId = getHardeningRunId();

  const typescriptErrors = runTypecheckCount();
  const lintWarnings = runLintWarningCount();

  const baseSignals = extractAuditSignals();
  const uxStateGaps = extractUxStateGaps();
  const layoutBreakpointsIssues = extractLayoutBreakpointIssues();

  const report = {
    typescriptErrors,
    lintWarnings,
    heavyComponents: baseSignals.heavyComponents,
    unnecessaryRerenders: baseSignals.unnecessaryRerenders,
    invalidUseEffects: baseSignals.invalidUseEffects,
    apiWithoutProtection: baseSignals.apiWithoutProtection,
    uxStateGaps,
    layoutBreakpointsIssues,
  };

  const payload = {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    artifact: "AuditReport",
    runId,
    generatedAt: nowIso(),
    report,
    prioritizedByImpact: buildPrioritizedImpact(report),
    criticalBlockers: CRITICAL_AUDIT_KEYS.reduce((acc, keyName) => {
      acc[keyName] = Array.isArray(report[keyName]) ? report[keyName].length : 0;
      return acc;
    }, {}),
  };

  assertAuditReportShape(report);

  const outputPath = writeJson(".hardening/audit-report.json", payload);
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  process.stdout.write(`\nAudit report saved to: ${toPosix(path.relative(ROOT_DIR, outputPath))}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}

