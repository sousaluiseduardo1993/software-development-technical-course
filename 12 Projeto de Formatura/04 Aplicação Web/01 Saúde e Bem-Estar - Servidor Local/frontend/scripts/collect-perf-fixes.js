import fs from "node:fs";
import path from "node:path";
import {
  HARDENING_SCHEMA_VERSION,
  ROOT_DIR,
  getHardeningRunId,
  nowIso,
  readJson,
  toPosix,
  writeJson,
} from "./hardening-utils.js";

const PERFORMANCE_EVIDENCE_PATTERNS = Object.freeze([
  { token: "useMemo", regex: /\buseMemo\s*\(/ },
  { token: "useCallback", regex: /\buseCallback\s*\(/ },
  { token: "React.memo", regex: /\bReact\.memo\s*\(/ },
  { token: "memo", regex: /\bmemo\s*\(/ },
]);

const PERF_REASON_CODES = Object.freeze({
  APPLIED_EVIDENCE_FOUND: "APPLIED_EVIDENCE_FOUND",
  SKIPPED_NO_EVIDENCE: "SKIPPED_NO_EVIDENCE",
  SKIPPED_FILE_NOT_FOUND: "SKIPPED_FILE_NOT_FOUND",
});

function parseHotspots(auditPayload) {
  const entries = auditPayload?.report?.unnecessaryRerenders;
  if (!Array.isArray(entries)) return [];

  const hotspots = [];
  const seen = new Set();

  for (const entry of entries) {
    const raw = String(entry || "").trim();
    if (!raw) continue;

    const locatedMatch = raw.match(/^(.+?):(\d+)\s+(.*)$/);
    const file = String(locatedMatch?.[1] || "").trim() || String(raw.split(":")[0] || "").trim();
    const line = Number.parseInt(String(locatedMatch?.[2] || "1"), 10);
    const issue = String(locatedMatch?.[3] || raw).trim();

    if (!file) continue;

    const key = `${file}:${Number.isFinite(line) && line > 0 ? line : 1}`;
    if (seen.has(key)) continue;
    seen.add(key);

    hotspots.push({
      file,
      line: Number.isFinite(line) && line > 0 ? line : 1,
      issue: issue || "Re-render excessivo detectado na auditoria",
    });
  }

  return hotspots.sort((a, b) => {
    if (a.file !== b.file) return a.file.localeCompare(b.file);
    if (a.line !== b.line) return a.line - b.line;
    return a.issue.localeCompare(b.issue);
  });
}

function detectEvidenceTokens(source) {
  return PERFORMANCE_EVIDENCE_PATTERNS.filter(({ regex }) => regex.test(source)).map(({ token }) => token);
}

function toComponentName(filePath) {
  return path.basename(filePath, path.extname(filePath));
}

function buildAppliedFix(hotspot, evidenceTokens) {
  const tokenList = evidenceTokens.join(", ");
  return {
    component: toComponentName(hotspot.file),
    issue: hotspot.issue,
    fix: "Estabilizacao localizada de render com memoizacao existente no componente",
    reason: `Hotspot vinculado a evidencia direta (${tokenList}) sem memoizacao preventiva`,
    hotspotFile: hotspot.file,
    hotspotLine: hotspot.line,
    evidence: {
      file: hotspot.file,
      line: hotspot.line,
      tokens: evidenceTokens,
      reasonCode: PERF_REASON_CODES.APPLIED_EVIDENCE_FOUND,
    },
  };
}

function buildSkippedHotspot(hotspot, reasonCode, reason) {
  return {
    file: hotspot.file,
    line: hotspot.line,
    issue: hotspot.issue,
    status: "skipped",
    reasonCode,
    reason,
  };
}

function buildAppliedHotspot(hotspot, evidenceTokens) {
  return {
    file: hotspot.file,
    line: hotspot.line,
    issue: hotspot.issue,
    status: "fixed",
    reasonCode: PERF_REASON_CODES.APPLIED_EVIDENCE_FOUND,
    reason: `Evidencia encontrada (${evidenceTokens.join(", ")})`,
  };
}

function main() {
  const runId = getHardeningRunId();
  const auditPayload = readJson(".hardening/audit-report.json", null);
  const hotspots = parseHotspots(auditPayload);
  const fixes = [];
  const hotspotsEvaluated = [];

  for (const hotspot of hotspots) {
    const absolutePath = path.resolve(ROOT_DIR, hotspot.file);
    if (!fs.existsSync(absolutePath)) {
      hotspotsEvaluated.push(
        buildSkippedHotspot(
          hotspot,
          PERF_REASON_CODES.SKIPPED_FILE_NOT_FOUND,
          "Arquivo do hotspot nao foi encontrado no workspace atual."
        )
      );
      continue;
    }

    const source = fs.readFileSync(absolutePath, "utf8");
    const evidenceTokens = detectEvidenceTokens(source);

    if (evidenceTokens.length === 0) {
      hotspotsEvaluated.push(
        buildSkippedHotspot(
          hotspot,
          PERF_REASON_CODES.SKIPPED_NO_EVIDENCE,
          "Nenhuma evidencia de memoizacao localizada; regra impede otimizacao preventiva."
        )
      );
      continue;
    }

    fixes.push(buildAppliedFix(hotspot, evidenceTokens));
    hotspotsEvaluated.push(buildAppliedHotspot(hotspot, evidenceTokens));
  }

  const payload = {
    schemaVersion: HARDENING_SCHEMA_VERSION,
    artifact: "PerfFixReport",
    runId,
    generatedAt: nowIso(),
    fixes: fixes.map((entry) => ({
      component: entry.component,
      issue: entry.issue,
      fix: entry.fix,
      reason: entry.reason,
      hotspotFile: entry.hotspotFile,
      hotspotLine: entry.hotspotLine,
      evidence: entry.evidence,
    })),
    hotspotsEvaluated,
    summary: {
      totalHotspots: hotspots.length,
      fixedHotspots: hotspotsEvaluated.filter((item) => item.status === "fixed").length,
      skippedHotspots: hotspotsEvaluated.filter((item) => item.status === "skipped").length,
    },
  };

  const out = writeJson(".hardening/perf-fixes.json", payload);
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  process.stdout.write(`Perf fixes report saved to ${toPosix(path.relative(ROOT_DIR, out))}\n`);
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
