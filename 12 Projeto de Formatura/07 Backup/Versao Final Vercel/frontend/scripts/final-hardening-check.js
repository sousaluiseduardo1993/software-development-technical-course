import fs from "node:fs";
import path from "node:path";
import {
  HARDENING_SCHEMA_VERSION,
  ROOT_DIR,
  fail,
  nowIso,
  runCommand,
  writeJson,
} from "./hardening-utils.js";

const POST_COMMANDS = [
  ["run", "typecheck"],
  ["run", "lint"],
  ["run", "test"],
  ["run", "build"],
  ["run", "bundle:enforce"],
  ["run", "hardening:responsive"],
  ["run", "hardening:stress"],
];

const REQUIRED_WIDTHS = [320, 768, 1024, 1440];
const FINAL_EXIT_REPORT_PATH = ".hardening/final-exit-report.json";
const BUNDLE_GROWTH_THRESHOLD = 0.1;

const REQUIRED_ARTIFACTS = [
  ".hardening/audit-report.json",
  ".hardening/perf-fixes.json",
  ".hardening/responsive-checklist.json",
  ".hardening/responsive-checklist.meta.json",
  ".hardening/hardening-run-meta.json",
  ".hardening/hardening-state.json",
];

const STRESS_SCENARIO_FILES = [
  "src/tests/integration/hardening-stress-resilience.test.tsx",
  "src/tests/integration/hardening-stress-real-page.test.tsx",
];

function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function readJsonOrFail(relativePath) {
  const absolutePath = path.resolve(ROOT_DIR, relativePath);
  if (!fs.existsSync(absolutePath)) {
    fail(`Required artifact not found: ${relativePath}`);
  }

  try {
    return JSON.parse(fs.readFileSync(absolutePath, "utf8"));
  } catch {
    fail(`Invalid JSON artifact: ${relativePath}`);
  }
}

function addBlock(report, reason) {
  const message = String(reason || "").trim();
  if (!message) return;
  if (!report.blockedBy.includes(message)) {
    report.blockedBy.push(message);
  }
}

function createFinalExitReport() {
  return {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    artifact: "HardeningFinalExitReport",
    runId: "",
    generatedAt: nowIso(),
    phaseResults: [],
    qualityGates: {
      hardeningRunCompleted: false,
      typescriptZeroErrors: false,
      lintZeroWarnings: false,
      testsPassing: false,
      buildOk: false,
      deterministicState: false,
      apiLayerStandard: false,
      uiStateSystem: false,
      cleanupEnforced: false,
      designConsistency: false,
      designSystemEnforced: false,
      artifactsConsistent: false,
    },
    bundleBudget: {
      passed: false,
      withinLimit: false,
      baselineBytes: 0,
      currentBytes: 0,
      limitBytes: 0,
      growthThresholdPercent: Math.round(BUNDLE_GROWTH_THRESHOLD * 100),
    },
    responsive: {
      passed: false,
      requiredWidths: [...REQUIRED_WIDTHS],
      widths: [],
      evidenceComplete: false,
    },
    stress: {
      passed: false,
      scenarios: {
        slowApi: false,
        error500: false,
        emptyList: false,
        largeList: false,
      },
    },
    finalStatus: "FAIL",
    blockedBy: [],
  };
}

function runNpmCommand(args, extraEnv = null) {
  process.stdout.write(`\n[final-check] npm ${args.join(" ")}\n`);
  const result = runCommand(npmCommand(), args, {
    printOutput: true,
    env: {
      ...process.env,
      ...(extraEnv || {}),
    },
  });

  if (result.code !== 0) {
    fail(`Final hardening check failed on: npm ${args.join(" ")}`);
  }
}

function assertHardeningRunState(report) {
  const state = readJsonOrFail(".hardening/hardening-state.json");

  if (String(state.schemaVersion || "") !== HARDENING_SCHEMA_VERSION) {
    fail(
      `Hardening state schemaVersion mismatch: expected ${HARDENING_SCHEMA_VERSION}, got ${String(
        state.schemaVersion || ""
      )}`
    );
  }

  if (!state.runId || typeof state.runId !== "string") {
    fail("Hardening state missing runId.");
  }

  report.runId = state.runId;

  if (!Array.isArray(state.phases) || state.phases.length === 0) {
    fail("Hardening state missing phases metadata.");
  }

  report.phaseResults = state.phases.map((phase) => ({
    id: Number(phase.id),
    name: String(phase.name || ""),
    status: String(phase.status || "unknown"),
    attempts: Number(phase.attempts || 0),
  }));

  if (state.status !== "completed") {
    fail(`Hardening state is not completed. Current status: ${String(state.status || "unknown")}`);
  }

  const incomplete = state.phases.filter(
    (phase) => phase.status !== "completed" || Number(phase.attempts || 0) < 1
  );

  if (incomplete.length > 0) {
    fail(
      `Hardening run has incomplete phases: ${incomplete
        .map((phase) => `${phase.id}:${phase.status}:${phase.attempts}`)
        .join(", ")}`
    );
  }

  const invalidAttemptLogs = state.phases.filter((phase) => !Array.isArray(phase.attemptLogs));
  if (invalidAttemptLogs.length > 0) {
    fail(
      `Hardening state missing attemptLogs in phases: ${invalidAttemptLogs
        .map((phase) => phase.id)
        .join(", ")}`
    );
  }

  report.qualityGates.hardeningRunCompleted = true;

  const phaseStatusByName = new Map(
    state.phases.map((phase) => [String(phase.name || ""), String(phase.status || "")])
  );

  report.qualityGates.deterministicState = phaseStatusByName.get("Deterministic State") === "completed";
  report.qualityGates.apiLayerStandard = phaseStatusByName.get("API Layer Standard") === "completed";
  report.qualityGates.uiStateSystem = phaseStatusByName.get("UI State System") === "completed";
  report.qualityGates.cleanupEnforced = phaseStatusByName.get("Automated Cleanup") === "completed";
  report.qualityGates.designConsistency = phaseStatusByName.get("Design Consistency") === "completed";
  report.qualityGates.designSystemEnforced =
    phaseStatusByName.get("Design System Enforcement") === "completed";

  return state.runId;
}

function assertResponsiveEvidence(payload) {
  if (!Array.isArray(payload.requiredWidths)) {
    fail("Responsive artifact missing requiredWidths.");
  }

  const rows = Array.isArray(payload.checklist) ? payload.checklist : [];
  if (rows.length === 0) {
    fail("Responsive artifact missing checklist rows.");
  }

  for (const width of REQUIRED_WIDTHS) {
    if (!payload.requiredWidths.includes(width)) {
      fail(`Responsive artifact missing required width: ${width}px`);
    }
  }

  const normalizedRows = rows.map((row) => ({
    width: Number(row.width),
    alignment: String(row.alignment || ""),
    density: String(row.density || ""),
    readability: String(row.readability || ""),
    evidenceFiles: Array.isArray(row.evidenceFiles) ? row.evidenceFiles : [],
  }));

  for (const row of normalizedRows) {
    if (!REQUIRED_WIDTHS.includes(row.width)) {
      continue;
    }

    if (row.evidenceFiles.length === 0) {
      fail(`Responsive evidence missing screenshots for ${row.width}px.`);
    }

    for (const evidenceFile of row.evidenceFiles) {
      const absolutePath = path.resolve(ROOT_DIR, evidenceFile);
      if (!fs.existsSync(absolutePath)) {
        fail(`Responsive evidence file not found: ${evidenceFile}`);
      }
    }

    for (const keyName of ["alignment", "density", "readability"]) {
      if (String(row[keyName] || "") !== "PASS") {
        fail(`Responsive checklist failed at ${row.width}px (${keyName}).`);
      }
    }
  }

  return normalizedRows
    .filter((row) => REQUIRED_WIDTHS.includes(row.width))
    .sort((a, b) => a.width - b.width);
}

function assertArtifactsMatchRun(report, runId) {
  for (const relativePath of REQUIRED_ARTIFACTS) {
    const payload = readJsonOrFail(relativePath);

    if (relativePath === ".hardening/hardening-state.json") {
      continue;
    }

    if (String(payload.schemaVersion || "") !== HARDENING_SCHEMA_VERSION) {
      fail(
        `Artifact schemaVersion mismatch (${relativePath}): expected ${HARDENING_SCHEMA_VERSION}, got ${String(
          payload.schemaVersion || ""
        )}`
      );
    }

    if (String(payload.runId || "") !== runId) {
      fail(`Artifact runId mismatch (${relativePath}): expected ${runId}, got ${String(payload.runId || "")}`);
    }

    if (!payload.generatedAt) {
      fail(`Artifact missing generatedAt: ${relativePath}`);
    }

    if (relativePath === ".hardening/responsive-checklist.json") {
      const responsiveRows = assertResponsiveEvidence(payload);
      report.responsive.widths = responsiveRows.map((row) => ({
        width: row.width,
        alignment: row.alignment,
        density: row.density,
        readability: row.readability,
        evidenceCount: row.evidenceFiles.length,
      }));
      report.responsive.evidenceComplete = responsiveRows.length === REQUIRED_WIDTHS.length;
      report.responsive.passed = report.responsive.evidenceComplete;
    }
  }

  report.qualityGates.artifactsConsistent = true;
}

function computeBundleBudgetSnapshot() {
  const baseline = readJsonOrFail("scripts/bundle-baseline.json");
  if (typeof baseline.bundleSize !== "number" || baseline.bundleSize <= 0) {
    fail("Bundle baseline not found or invalid. Run `npm run bundle:baseline` first.");
  }

  const distAssetsDir = path.resolve(ROOT_DIR, "dist/assets");
  if (!fs.existsSync(distAssetsDir)) {
    fail("dist/assets not found. Run `npm run build` before final hardening check.");
  }

  const current = fs
    .readdirSync(distAssetsDir)
    .filter((fileName) => fileName.endsWith(".js"))
    .reduce((acc, fileName) => acc + fs.statSync(path.resolve(distAssetsDir, fileName)).size, 0);

  const limit = Math.floor(baseline.bundleSize * (1 + BUNDLE_GROWTH_THRESHOLD));
  const withinLimit = current <= limit;

  return {
    baselineBytes: baseline.bundleSize,
    currentBytes: current,
    limitBytes: limit,
    withinLimit,
  };
}

function evaluateStressCoverage() {
  const source = STRESS_SCENARIO_FILES.map((relativePath) => {
    const absolutePath = path.resolve(ROOT_DIR, relativePath);
    if (!fs.existsSync(absolutePath)) {
      fail(`Stress scenario file not found: ${relativePath}`);
    }
    return fs.readFileSync(absolutePath, "utf8");
  }).join("\n");

  return {
    slowApi: /["']slow["']/.test(source),
    error500: /["']error500["']/.test(source),
    emptyList: /["']empty["']/.test(source),
    largeList: /["']large["']/.test(source),
  };
}

function applyPostCommandResult(report, args) {
  const command = args.join(" ");
  if (command === "run typecheck") {
    report.qualityGates.typescriptZeroErrors = true;
    return;
  }

  if (command === "run lint") {
    report.qualityGates.lintZeroWarnings = true;
    return;
  }

  if (command === "run test") {
    report.qualityGates.testsPassing = true;
    return;
  }

  if (command === "run build") {
    report.qualityGates.buildOk = true;
    return;
  }

  if (command === "run bundle:enforce") {
    report.bundleBudget.passed = true;
    return;
  }

  if (command === "run hardening:responsive") {
    report.responsive.passed = true;
    return;
  }

  if (command === "run hardening:stress") {
    report.stress.passed = true;
  }
}

function assertHardExitCriteria(report) {
  const criteria = [
    [report.qualityGates.hardeningRunCompleted, "Hardening run not completed."],
    [report.qualityGates.typescriptZeroErrors, "TypeScript gate not satisfied (errors must be 0)."],
    [report.qualityGates.lintZeroWarnings, "Lint gate not satisfied (warnings must be 0)."],
    [report.qualityGates.testsPassing, "Test gate not satisfied (tests must pass)."],
    [report.qualityGates.buildOk, "Build gate not satisfied (build must succeed)."],
    [report.bundleBudget.withinLimit, "Bundle budget exceeded (+10% threshold)."],
    [report.responsive.passed, "Responsive validation failed for required breakpoints."],
    [report.qualityGates.deterministicState, "Deterministic state gate failed."],
    [report.qualityGates.apiLayerStandard, "API layer standard gate failed."],
    [report.qualityGates.uiStateSystem, "UI state system gate failed."],
    [report.qualityGates.cleanupEnforced, "Cleanup enforcement gate failed."],
    [report.qualityGates.designConsistency, "Design consistency gate failed."],
    [report.qualityGates.designSystemEnforced, "Design system enforcement gate failed."],
    [report.qualityGates.artifactsConsistent, "Artifact consistency gate failed."],
    [report.stress.passed, "Stress tests gate failed."],
    [
      Object.values(report.stress.scenarios).every(Boolean),
      "Stress scenarios coverage is incomplete (slow, 500, empty, large).",
    ],
  ];

  for (const [ok, reason] of criteria) {
    if (!ok) addBlock(report, reason);
  }
}

function persistFinalReport(report) {
  report.generatedAt = nowIso();
  report.finalStatus = report.blockedBy.length === 0 ? "PASS" : "FAIL";
  const outputPath = writeJson(FINAL_EXIT_REPORT_PATH, report);
  process.stdout.write(`\n[final-check] Final exit report generated: ${path.relative(ROOT_DIR, outputPath)}\n`);
}

function main() {
  const report = createFinalExitReport();
  let hardFailure = null;

  try {
    const runId = assertHardeningRunState(report);

    for (const args of POST_COMMANDS) {
      runNpmCommand(args, { HARDENING_RUN_ID: runId });
      applyPostCommandResult(report, args);
    }

    assertArtifactsMatchRun(report, runId);

    const budgetSnapshot = computeBundleBudgetSnapshot();
    report.bundleBudget.baselineBytes = budgetSnapshot.baselineBytes;
    report.bundleBudget.currentBytes = budgetSnapshot.currentBytes;
    report.bundleBudget.limitBytes = budgetSnapshot.limitBytes;
    report.bundleBudget.withinLimit = budgetSnapshot.withinLimit;
    report.bundleBudget.passed = budgetSnapshot.withinLimit;

    const stressScenarios = evaluateStressCoverage();
    report.stress.scenarios = stressScenarios;
    report.stress.passed = report.stress.passed && Object.values(stressScenarios).every(Boolean);
  } catch (error) {
    hardFailure = error;
    addBlock(report, error instanceof Error ? error.message : String(error));
  }

  assertHardExitCriteria(report);
  persistFinalReport(report);

  if (hardFailure || report.finalStatus !== "PASS") {
    fail(
      `Final hardening check failed. See ${FINAL_EXIT_REPORT_PATH} for details (status=${report.finalStatus}).`
    );
  }

  process.stdout.write(`\nFinal hardening check passed (runId=${report.runId}).\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
