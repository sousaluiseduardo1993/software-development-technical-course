import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  HARDENING_SCHEMA_VERSION,
  ROOT_DIR,
  ensureHardeningDir,
  fail,
  nowIso,
  readJson,
  runCommand,
  setCommandObserver,
  writeJson,
  logPhase,
} from "./hardening-utils.js";

const STATE_PATH = ".hardening/hardening-state.json";
const RUN_META_PATH = ".hardening/hardening-run-meta.json";
const AUDIT_REPORT_PATH = ".hardening/audit-report.json";
const PERF_FIXES_PATH = ".hardening/perf-fixes.json";
const RESPONSIVE_CHECKLIST_PATH = ".hardening/responsive-checklist.json";

const DEFAULT_MAX_ATTEMPTS = 5;

const REQUIRED_AUDIT_KEYS = Object.freeze([
  "typescriptErrors",
  "lintWarnings",
  "heavyComponents",
  "unnecessaryRerenders",
  "invalidUseEffects",
  "apiWithoutProtection",
  "uxStateGaps",
  "layoutBreakpointsIssues",
]);

const CRITICAL_AUDIT_KEYS = Object.freeze([
  "invalidUseEffects",
  "apiWithoutProtection",
  "uxStateGaps",
  "layoutBreakpointsIssues",
]);

const REQUIRED_PERF_FIX_KEYS = Object.freeze(["component", "issue", "fix", "reason"]);
const PERF_FIXED_REASON_CODE = "APPLIED_EVIDENCE_FOUND";
const PERF_SKIPPED_REASON_PREFIX = "SKIPPED_";
const REQUIRED_RESPONSIVE_WIDTHS = Object.freeze([320, 768, 1024, 1440]);

function createRunId() {
  return `run_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function resolveMaxAttempts(rawValue = process.env.HARDENING_MAX_ATTEMPTS) {
  const parsed = Number.parseInt(String(rawValue || ""), 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return DEFAULT_MAX_ATTEMPTS;
}

const RUN_ID = String(process.env.HARDENING_RUN_ID || createRunId());
const MAX_ATTEMPTS = resolveMaxAttempts();
const RUN_ENV = Object.freeze({
  HARDENING_RUN_ID: RUN_ID,
});

function npmCommand() {
  return process.platform === "win32" ? "npm.cmd" : "npm";
}

function runNpm(args, opts = {}) {
  logPhase(`npm ${args.join(" ")}`);
  const result = runCommand(npmCommand(), args, {
    printOutput: true,
    env: {
      ...RUN_ENV,
      ...(opts.env || {}),
    },
    ...(opts || {}),
  });
  if (result.code !== 0) {
    fail(`Command failed: npm ${args.join(" ")}`);
  }
}

function runNodeScript(scriptName, args = []) {
  const command = process.platform === "win32" ? "node.exe" : "node";
  const scriptPath = path.resolve(ROOT_DIR, "scripts", scriptName);
  const result = runCommand(command, [scriptPath, ...args], {
    printOutput: true,
    env: RUN_ENV,
  });
  if (result.code !== 0) {
    const suffix = args.length > 0 ? ` ${args.join(" ")}` : "";
    fail(`Script failed: ${scriptName}${suffix}`);
  }
}

export function createFreshState(phases, { runId, maxAttempts, previousRunId = "" } = {}) {
  const resolvedRunId = String(runId || RUN_ID);
  const resolvedMaxAttempts = resolveMaxAttempts(maxAttempts);

  return {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    runId: resolvedRunId,
    previousRunId: previousRunId || "",
    startedAt: nowIso(),
    completedAt: "",
    lastUpdatedAt: nowIso(),
    maxAttempts: resolvedMaxAttempts,
    status: "running",
    currentPhaseId: null,
    phases: phases.map((phase) => ({
      id: phase.id,
      name: phase.name,
      status: "pending",
      attempts: 0,
      startedAt: "",
      completedAt: "",
      lastError: "",
      attemptLogs: [],
    })),
  };
}

function createRunMeta(state) {
  return {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    runId: state.runId,
    status: state.status,
    startedAt: state.startedAt,
    completedAt: state.completedAt || "",
    maxAttempts: state.maxAttempts,
    currentPhaseId: state.currentPhaseId,
    generatedAt: nowIso(),
  };
}

function persistState(state) {
  state.lastUpdatedAt = nowIso();
  writeJson(STATE_PATH, state);
  writeJson(RUN_META_PATH, createRunMeta(state));
}

function getPhaseState(state, id) {
  const target = state.phases.find((phase) => phase.id === id);
  if (!target) fail(`Phase state not found: ${id}`);
  return target;
}

function ensureAttemptLog(phaseState, attempt) {
  if (!Array.isArray(phaseState.attemptLogs)) {
    phaseState.attemptLogs = [];
  }

  const existing = phaseState.attemptLogs.find((item) => item.attempt === attempt);
  if (existing) return existing;

  const created = {
    attempt,
    startedAt: nowIso(),
    completedAt: "",
    status: "in_progress",
    error: "",
    commands: [],
  };
  phaseState.attemptLogs.push(created);
  return created;
}

function appendAttemptCommand(attemptLog, commandEntry) {
  if (!attemptLog) return;
  if (!Array.isArray(attemptLog.commands)) {
    attemptLog.commands = [];
  }

  attemptLog.commands.push({
    command: commandEntry.commandLine || "",
    cwd: commandEntry.cwd || ROOT_DIR,
    code: Number(commandEntry.code || 0),
    durationMs: Number(commandEntry.durationMs || 0),
    startedAt: commandEntry.startedAt || "",
    endedAt: commandEntry.endedAt || "",
  });
}

function markInProgress(state, phase, attempt) {
  state.currentPhaseId = phase.id;
  const phaseState = getPhaseState(state, phase.id);
  phaseState.status = "in_progress";
  phaseState.attempts = attempt;
  const attemptLog = ensureAttemptLog(phaseState, attempt);
  attemptLog.status = "in_progress";
  attemptLog.error = "";
  if (!attemptLog.startedAt) {
    attemptLog.startedAt = nowIso();
  }
  if (!phaseState.startedAt) {
    phaseState.startedAt = nowIso();
  }
  persistState(state);
}

function markCompleted(state, phase, attempt) {
  const phaseState = getPhaseState(state, phase.id);
  phaseState.status = "completed";
  phaseState.completedAt = nowIso();
  phaseState.lastError = "";
  if (Number.isFinite(attempt)) {
    const attemptLog = ensureAttemptLog(phaseState, attempt);
    attemptLog.status = "completed";
    attemptLog.completedAt = nowIso();
    attemptLog.error = "";
  }
  persistState(state);
}

function markFailed(state, phase, error, attempt) {
  const phaseState = getPhaseState(state, phase.id);
  phaseState.status = "failed";
  phaseState.lastError = error instanceof Error ? error.message : String(error);
  if (Number.isFinite(attempt)) {
    const attemptLog = ensureAttemptLog(phaseState, attempt);
    attemptLog.status = "failed";
    attemptLog.completedAt = nowIso();
    attemptLog.error = phaseState.lastError;
  }
  persistState(state);
}

function assertArrayField(report, keyName) {
  if (!Array.isArray(report[keyName])) {
    fail(`Audit report field must be an array: ${keyName}`);
  }
}

function assertArtifactEnvelope(payload, expectedArtifact, expectedRunId = RUN_ID) {
  if (!payload || typeof payload !== "object") {
    fail(`${expectedArtifact} payload missing or invalid.`);
  }

  if (String(payload.schemaVersion || "") !== HARDENING_SCHEMA_VERSION) {
    fail(
      `${expectedArtifact} schemaVersion mismatch: expected ${HARDENING_SCHEMA_VERSION}, got ${String(
        payload.schemaVersion || ""
      )}`
    );
  }

  if (String(payload.artifact || "") !== expectedArtifact) {
    fail(`${expectedArtifact} artifact mismatch: got ${String(payload.artifact || "")}`);
  }

  if (String(payload.runId || "") !== String(expectedRunId || "")) {
    fail(
      `${expectedArtifact} runId mismatch: expected ${String(expectedRunId || "")}, got ${String(
        payload.runId || ""
      )}`
    );
  }

  if (!payload.generatedAt || typeof payload.generatedAt !== "string") {
    fail(`${expectedArtifact} generatedAt is required.`);
  }
}

export function validateAuditReportPayload(payload, expectedRunId = RUN_ID) {
  if (!payload || typeof payload !== "object") {
    fail("Audit report missing or invalid.");
  }

  assertArtifactEnvelope(payload, "AuditReport", expectedRunId);

  const report = payload.report;
  if (!report || typeof report !== "object") {
    fail("Audit report payload missing report object.");
  }

  if (!Array.isArray(payload.prioritizedByImpact)) {
    fail("Audit report payload missing prioritizedByImpact array.");
  }

  if (typeof report.typescriptErrors !== "number") {
    fail("Audit report typescriptErrors must be a number.");
  }

  if (typeof report.lintWarnings !== "number") {
    fail("Audit report lintWarnings must be a number.");
  }

  for (const keyName of REQUIRED_AUDIT_KEYS) {
    if (!(keyName in report)) {
      fail(`Audit report missing field: ${keyName}`);
    }
  }

  for (const arrayField of REQUIRED_AUDIT_KEYS.filter((item) => !["typescriptErrors", "lintWarnings"].includes(item))) {
    assertArrayField(report, arrayField);
  }

  return report;
}

function assertCriticalAuditBlockers(report) {
  const blockers = [];

  for (const keyName of CRITICAL_AUDIT_KEYS) {
    const entries = report[keyName];
    if (Array.isArray(entries) && entries.length > 0) {
      blockers.push({
        key: keyName,
        count: entries.length,
        samples: entries.slice(0, 3),
      });
    }
  }

  if (blockers.length === 0) return;

  const messageLines = ["Structural audit found blocking critical gaps:"];
  for (const blocker of blockers) {
    messageLines.push(`- ${blocker.key}: ${blocker.count}`);
    for (const sample of blocker.samples) {
      messageLines.push(`  - ${sample}`);
    }
  }

  fail(messageLines.join("\n"));
}

function assertAuditGateQuality(report) {
  if (Number(report.typescriptErrors || 0) > 0) {
    fail(`Structural audit blocked: typescriptErrors=${report.typescriptErrors}`);
  }

  if (Number(report.lintWarnings || 0) > 0) {
    fail(`Structural audit blocked: lintWarnings=${report.lintWarnings}`);
  }
}

function ensureAuditExistsAndCriticalChecks() {
  const payload = readJson(AUDIT_REPORT_PATH, null);
  const report = validateAuditReportPayload(payload, RUN_ID);
  assertAuditGateQuality(report);
  assertCriticalAuditBlockers(report);
}

export function validatePerfFixesPayload(payload, expectedRunId = RUN_ID) {
  if (!payload || typeof payload !== "object") {
    fail("Perf fixes report missing or invalid.");
  }

  assertArtifactEnvelope(payload, "PerfFixReport", expectedRunId);

  if (!Array.isArray(payload.fixes)) {
    fail("Perf fixes payload missing fixes array.");
  }

  if (!Array.isArray(payload.hotspotsEvaluated)) {
    fail("Perf fixes payload missing hotspotsEvaluated array.");
  }

  const hotspotSet = new Set(
    payload.hotspotsEvaluated
      .map((entry) => String(entry?.file || ""))
      .filter(Boolean)
  );

  for (const [index, hotspot] of payload.hotspotsEvaluated.entries()) {
    if (!hotspot || typeof hotspot !== "object") {
      fail(`Perf hotspot at index ${index} is invalid.`);
    }

    if (typeof hotspot.file !== "string" || !hotspot.file.trim()) {
      fail(`Perf hotspot at index ${index} missing file.`);
    }

    if (typeof hotspot.issue !== "string" || !hotspot.issue.trim()) {
      fail(`Perf hotspot at index ${index} missing issue.`);
    }

    if (typeof hotspot.status !== "string" || !["fixed", "skipped"].includes(hotspot.status)) {
      fail(`Perf hotspot at index ${index} has invalid status.`);
    }

    if (typeof hotspot.reasonCode !== "string" || !hotspot.reasonCode.trim()) {
      fail(`Perf hotspot at index ${index} missing reasonCode.`);
    }

    if (typeof hotspot.reason !== "string" || !hotspot.reason.trim()) {
      fail(`Perf hotspot at index ${index} missing reason.`);
    }

    if (hotspot.status === "fixed" && hotspot.reasonCode !== PERF_FIXED_REASON_CODE) {
      fail(
        `Perf hotspot at index ${index} must use ${PERF_FIXED_REASON_CODE} when status=fixed.`
      );
    }

    if (hotspot.status === "skipped" && !hotspot.reasonCode.startsWith(PERF_SKIPPED_REASON_PREFIX)) {
      fail(
        `Perf hotspot at index ${index} must use reasonCode prefix ${PERF_SKIPPED_REASON_PREFIX} when status=skipped.`
      );
    }
  }

  for (const [index, fix] of payload.fixes.entries()) {
    if (!fix || typeof fix !== "object") {
      fail(`Perf fix at index ${index} is invalid.`);
    }

    for (const keyName of REQUIRED_PERF_FIX_KEYS) {
      if (typeof fix[keyName] !== "string" || !String(fix[keyName]).trim()) {
        fail(`Perf fix at index ${index} missing required field: ${keyName}`);
      }
    }

    const hotspotFile = String(fix.hotspotFile || "").trim();
    if (!hotspotFile) {
      fail(`Perf fix at index ${index} missing hotspotFile linkage.`);
    }

    if (!hotspotSet.has(hotspotFile)) {
      fail(`Perf fix at index ${index} references unknown hotspotFile: ${hotspotFile}`);
    }

    if (!fix.evidence || typeof fix.evidence !== "object") {
      fail(`Perf fix at index ${index} missing evidence object.`);
    }

    if (String(fix.evidence.reasonCode || "") !== PERF_FIXED_REASON_CODE) {
      fail(`Perf fix at index ${index} must use evidence reasonCode=${PERF_FIXED_REASON_CODE}.`);
    }

    if (!Array.isArray(fix.evidence.tokens) || fix.evidence.tokens.length === 0) {
      fail(`Perf fix at index ${index} must include evidence tokens.`);
    }
  }

  return payload;
}

export function validateResponsiveChecklistPayload(payload, expectedRunId = RUN_ID) {
  if (!payload || typeof payload !== "object") {
    fail("Responsive checklist missing or invalid.");
  }

  assertArtifactEnvelope(payload, "ResponsiveChecklist", expectedRunId);

  if (!Array.isArray(payload.requiredWidths)) {
    fail("Responsive checklist missing requiredWidths array.");
  }

  if (!Array.isArray(payload.checklist)) {
    fail("Responsive checklist missing checklist array.");
  }

  for (const width of REQUIRED_RESPONSIVE_WIDTHS) {
    if (!payload.requiredWidths.includes(width)) {
      fail(`Responsive checklist missing required width: ${width}px`);
    }
  }

  if (Array.isArray(payload.missing) && payload.missing.length > 0) {
    fail(`Responsive checklist missing mandatory widths: ${payload.missing.join(", ")}`);
  }

  for (const item of payload.checklist) {
    if (
      !item ||
      typeof item !== "object" ||
      typeof item.width !== "number" ||
      !Array.isArray(item.evidenceFiles)
    ) {
      fail("Responsive checklist row is invalid.");
    }

    for (const keyName of ["alignment", "density", "readability"]) {
      if (String(item[keyName] || "") !== "PASS") {
        fail(`Responsive checklist failed on ${item.width}px (${keyName}).`);
      }
    }
  }

  return payload;
}

function runQualityGates() {
  runNpm(["run", "typecheck"]);
  runNpm(["run", "lint"]);
  runNpm(["run", "test"]);
  runNpm(["run", "build"]);
}

function autoFixQualityGates() {
  runNodeScript("auto-fix-quality-gates.js");
}

function runFocusedTests(files) {
  runNpm(["run", "test", "--", ...files]);
}

export function executePhaseCycle({
  maxAttempts,
  execute,
  validate,
  correct,
  onAttemptStart,
  onAttemptFailure,
  onCorrectionApplied,
}) {
  const attemptsLimit = resolveMaxAttempts(maxAttempts);
  let lastError = null;

  for (let attempt = 1; attempt <= attemptsLimit; attempt += 1) {
    onAttemptStart?.(attempt);

    try {
      execute();
      validate();
      return { attempts: attempt };
    } catch (error) {
      lastError = error;
      onAttemptFailure?.(attempt, error);

      if (attempt >= attemptsLimit) {
        break;
      }

      if (typeof correct !== "function") {
        break;
      }

      logPhase(`Applying automatic correction (attempt ${attempt}/${attemptsLimit})...`);
      correct();
      onCorrectionApplied?.(attempt);
    }
  }

  const reason = lastError instanceof Error ? lastError.message : String(lastError || "Unknown error");
  fail(`Phase failed after ${attemptsLimit} attempt(s): ${reason}`);
}

function runPhase(state, phase) {
  let activeAttempt = null;

  try {
    const result = executePhaseCycle({
      maxAttempts: state.maxAttempts,
      execute: phase.execute,
      validate: phase.validate,
      correct: phase.correct,
      onAttemptStart: (attempt) => {
        logPhase(`Phase ${phase.id} - ${phase.name} (attempt ${attempt}/${state.maxAttempts})`);
        activeAttempt = attempt;
        markInProgress(state, phase, attempt);
        setCommandObserver((commandEntry) => {
          const phaseState = getPhaseState(state, phase.id);
          const attemptLog = ensureAttemptLog(phaseState, attempt);
          appendAttemptCommand(attemptLog, commandEntry);
          persistState(state);
        });
      },
      onAttemptFailure: (attempt, error) => {
        markFailed(state, phase, error, attempt);
      },
      onCorrectionApplied: (attempt) => {
        const phaseState = getPhaseState(state, phase.id);
        const attemptLog = ensureAttemptLog(phaseState, attempt);
        if (attemptLog.status === "in_progress") {
          attemptLog.status = "failed";
          attemptLog.completedAt = nowIso();
          attemptLog.error = "Validation failed and automatic correction was applied.";
          persistState(state);
        }
      },
    });

    markCompleted(state, phase, result.attempts);
  } catch (error) {
    if (Number.isFinite(activeAttempt)) {
      markFailed(state, phase, error, activeAttempt);
    }
    throw error;
  } finally {
    setCommandObserver(null);
  }
}

function assertPhaseEntryLock(state, phaseId) {
  const previousPhases = state.phases.filter((phase) => phase.id < phaseId);
  const incompletePrevious = previousPhases.filter((phase) => phase.status !== "completed");
  if (incompletePrevious.length === 0) return;

  fail(
    `Execution lock violation before phase ${phaseId}: previous phases not completed (${incompletePrevious
      .map((phase) => `${phase.id}:${phase.status}`)
      .join(", ")})`
  );
}

function assertPhaseCompletedLock(state, phaseId) {
  const currentPhase = state.phases.find((phase) => phase.id === phaseId);
  if (currentPhase?.status === "completed") return;
  fail(`Execution lock violation after phase ${phaseId}: phase status is ${String(currentPhase?.status || "missing")}`);
}

function buildPhases() {
  return [
    {
      id: 0,
      name: "Structural Audit",
      execute: () => runNpm(["run", "hardening:audit"]),
      validate: () => ensureAuditExistsAndCriticalChecks(),
      correct: () => runNpm(["run", "hardening:audit"]),
    },
    {
      id: 1,
      name: "Quality Gates",
      execute: () => runQualityGates(),
      validate: () => runQualityGates(),
      correct: () => autoFixQualityGates(),
    },
    {
      id: 2,
      name: "Performance Evidence",
      execute: () => runNodeScript("collect-perf-fixes.js"),
      validate: () => {
        const payload = readJson(PERF_FIXES_PATH, null);
        validatePerfFixesPayload(payload);
      },
      correct: () => runNodeScript("collect-perf-fixes.js"),
    },
    {
      id: 3,
      name: "Route Code Splitting",
      execute: () => runNpm(["run", "build"]),
      validate: () => runNodeScript("check-route-splitting.js"),
      correct: () => runNodeScript("check-route-splitting.js"),
    },
    {
      id: 4,
      name: "Bundle Budget Enforced",
      execute: () => runNpm(["run", "build"]),
      validate: () => runNpm(["run", "bundle:enforce"]),
      correct: () => runNpm(["run", "bundle:check"]),
    },
    {
      id: 5,
      name: "Deterministic State",
      execute: () => runNodeScript("check-deterministic-state.js"),
      validate: () => runNodeScript("check-deterministic-state.js"),
      correct: () => runNodeScript("check-deterministic-state.js"),
    },
    {
      id: 6,
      name: "API Layer Standard",
      execute: () => runNodeScript("check-api-layer.js"),
      validate: () => runNodeScript("check-api-layer.js"),
      correct: () => runNodeScript("check-api-layer.js"),
    },
    {
      id: 7,
      name: "UI State System",
      execute: () => runNodeScript("check-ui-state-system.js"),
      validate: () => runNodeScript("check-ui-state-system.js"),
      correct: () => runNodeScript("check-ui-state-system.js"),
    },
    {
      id: 8,
      name: "Design Consistency",
      execute: () => runNpm(["run", "lint"]),
      validate: () => runNodeScript("scan-design-system-usage.js"),
      correct: () => runNpm(["run", "lint", "--", "--fix"]),
    },
    {
      id: 9,
      name: "Responsive Validation",
      execute: () => {
        runNpm(["run", "build"]);
        runNpm(["run", "hardening:responsive"]);
      },
      validate: () => {
        const payload = readJson(RESPONSIVE_CHECKLIST_PATH, null);
        validateResponsiveChecklistPayload(payload, RUN_ID);
      },
      correct: () => runNpm(["run", "hardening:responsive"]),
    },
    {
      id: 10,
      name: "Accessibility Critical",
      execute: () =>
        runFocusedTests([
          "src/tests/integration/hydration-goal-modal-a11y.test.tsx",
          "src/tests/integration/notification-prefs-a11y.test.tsx",
          "src/tests/integration/mobile-drawer-contract.test.tsx",
          "src/tests/integration/a11y-focus-visible-contract.test.tsx",
        ]),
      validate: () =>
        runFocusedTests([
          "src/tests/integration/hydration-goal-modal-a11y.test.tsx",
          "src/tests/integration/notification-prefs-a11y.test.tsx",
          "src/tests/integration/a11y-focus-visible-contract.test.tsx",
        ]),
      correct: () =>
        runFocusedTests([
          "src/tests/integration/hydration-goal-modal-a11y.test.tsx",
          "src/tests/integration/a11y-focus-visible-contract.test.tsx",
        ]),
    },
    {
      id: 11,
      name: "Automated Cleanup",
      execute: () => runNodeScript("check-cleanup.js"),
      validate: () => runNodeScript("check-cleanup.js"),
      correct: () => runNodeScript("check-cleanup.js", ["--fix"]),
    },
    {
      id: 12,
      name: "Design System Enforcement",
      execute: () => runNpm(["run", "lint"]),
      validate: () => runNodeScript("scan-design-system-usage.js"),
      correct: () => runNpm(["run", "lint", "--", "--fix"]),
    },
    {
      id: 13,
      name: "Automated Audit Scan",
      execute: () => runNpm(["run", "hardening:audit"]),
      validate: () => {
        const payload = readJson(AUDIT_REPORT_PATH, null);
        validateAuditReportPayload(payload);
        runNodeScript("scan-design-system-usage.js");
      },
      correct: () => runNpm(["run", "hardening:audit"]),
    },
    {
      id: 14,
      name: "Critical Flow Tests",
      execute: () =>
        runFocusedTests([
          "src/tests/integration/login-form.test.tsx",
          "src/tests/integration/account-page-contract.test.tsx",
          "src/tests/integration/admin-users-critical-confirm.test.tsx",
        ]),
      validate: () =>
        runFocusedTests([
          "src/tests/integration/login-form.test.tsx",
          "src/tests/integration/account-page-contract.test.tsx",
        ]),
      correct: () => runNpm(["run", "test"]),
    },
    {
      id: 15,
      name: "Stress Tests",
      execute: () => runNpm(["run", "hardening:stress"]),
      validate: () => runNpm(["run", "hardening:stress"]),
      correct: () => runNpm(["run", "hardening:stress"]),
    },
    {
      id: 16,
      name: "Final Responsive Checklist",
      execute: () => {
        runNpm(["run", "build"]);
        runNpm(["run", "hardening:responsive"]);
      },
      validate: () => {
        const payload = readJson(RESPONSIVE_CHECKLIST_PATH, null);
        validateResponsiveChecklistPayload(payload, RUN_ID);
      },
      correct: () => runNpm(["run", "hardening:responsive"]),
    },
    {
      id: 17,
      name: "Final Component Contracts",
      execute: () =>
        runFocusedTests([
          "src/tests/integration/shared-components-contract.test.tsx",
          "src/tests/integration/ui-system-action-button-guard.test.ts",
          "src/tests/integration/ui-system-components.test.tsx",
        ]),
      validate: () =>
        runFocusedTests([
          "src/tests/integration/shared-components-contract.test.tsx",
          "src/tests/integration/ui-system-components.test.tsx",
        ]),
      correct: () => runNpm(["run", "test"]),
    },
  ];
}

export function main() {
  ensureHardeningDir();

  const phases = buildPhases();
  const previousState = readJson(STATE_PATH, null);
  const state = createFreshState(phases, {
    runId: RUN_ID,
    maxAttempts: MAX_ATTEMPTS,
    previousRunId: previousState?.runId || "",
  });

  persistState(state);

  for (const phase of phases) {
    assertPhaseEntryLock(state, phase.id);
    runPhase(state, phase);
    assertPhaseCompletedLock(state, phase.id);
  }

  state.status = "completed";
  state.currentPhaseId = null;
  state.completedAt = nowIso();
  persistState(state);

  logPhase(`All hardening phases completed successfully (runId=${state.runId}).`);
}

function writeFailedState(error) {
  const message = error instanceof Error ? error.message : String(error);
  const existing = readJson(STATE_PATH, null);

  if (existing && existing.runId === RUN_ID) {
    existing.status = "failed";
    existing.currentPhaseId = existing.currentPhaseId || null;
    existing.lastUpdatedAt = nowIso();
    existing.completedAt = "";
    existing.lastError = message;
    writeJson(STATE_PATH, existing);
    writeJson(RUN_META_PATH, createRunMeta(existing));
    return;
  }

  const failedState = {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    runId: RUN_ID,
    previousRunId: existing?.runId || "",
    startedAt: nowIso(),
    completedAt: "",
    lastUpdatedAt: nowIso(),
    maxAttempts: MAX_ATTEMPTS,
    status: "failed",
    currentPhaseId: null,
    lastError: message,
    phases: [],
  };

  writeJson(STATE_PATH, failedState);
  writeJson(RUN_META_PATH, createRunMeta(failedState));
}

function isEntrypoint() {
  const entry = process.argv[1];
  if (!entry) return false;
  return pathToFileURL(path.resolve(entry)).href === import.meta.url;
}

if (isEntrypoint()) {
  try {
    main();
  } catch (error) {
    writeFailedState(error);
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}
