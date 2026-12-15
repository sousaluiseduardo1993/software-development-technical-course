import fs from "node:fs";
import path from "node:path";
import { ROOT_DIR, collectFiles, fail, toPosix } from "./hardening-utils.js";

const SRC_DIR = path.resolve(ROOT_DIR, "src");
const CLIENT_PATH = path.resolve(ROOT_DIR, "src/services/api/client.ts");
const ADAPTER_PATH = path.resolve(ROOT_DIR, "src/services/api/adapters/httpAdapter.ts");
const COMMON_TYPES_PATH = path.resolve(ROOT_DIR, "src/types/api/common.ts");

function assertSafeApiContract(commonTypesSource) {
  if (!/type\s+SafeApiResult\s*<\s*TData\s*>\s*=\s*\{[\s\S]*data\?:\s*TData;[\s\S]*error\?:\s*string;[\s\S]*\}/m.test(commonTypesSource)) {
    fail("SafeApiResult<T> contract must expose { data?: T; error?: string }.");
  }
}

function assertClientSafeContract(clientSource) {
  if (!/\bsafeRequest\s*<\s*TResponse\s*=\s*unknown,\s*TBody\s*=\s*unknown\s*>/.test(clientSource)) {
    fail("apiClient.safeRequest<T>() generic contract is required.");
  }

  if (!/Promise<\s*SafeApiResult<\s*TResponse\s*>\s*>/.test(clientSource)) {
    fail("apiClient.safeRequest must return Promise<SafeApiResult<TResponse>>.");
  }

  if (!/const\s+result\s*=\s*await\s+apiClient\.safeRequest<[^>]*>\(/.test(clientSource)) {
    fail("apiClient.request must delegate to safeRequest.");
  }

  if (!/\bsafeDownload\s*\(/.test(clientSource)) {
    fail("apiClient.safeDownload() is required.");
  }
}

function assertAdapterProtection(adapterSource) {
  const downloadStart = adapterSource.indexOf("async function download");
  const downloadSlice = downloadStart >= 0 ? adapterSource.slice(downloadStart, downloadStart + 3200) : "";

  if (!downloadSlice) {
    fail("download() function not found in http adapter.");
  }

  if (!downloadSlice.includes("AbortController") || !downloadSlice.includes("setTimeout")) {
    fail("download() must enforce timeout via AbortController.");
  }

  if (!downloadSlice.includes("try {") || !downloadSlice.includes("catch")) {
    fail("download() must implement try/catch error mapping.");
  }

  if (!downloadSlice.includes("new ApiError")) {
    fail("download() must map failures to ApiError.");
  }
}

function assertNoDirectFetchOutsideAdapter() {
  const sourceFiles = collectFiles(SRC_DIR, new Set([".ts", ".tsx", ".js", ".jsx"]));
  const directFetchViolations = [];

  for (const file of sourceFiles) {
    const relativePath = toPosix(file.relativePath);
    if (/\.(test|spec)\.(ts|tsx|js|jsx)$/.test(relativePath)) continue;
    if (/\/src\/(tests?|test)\//.test(relativePath)) continue;

    const source = fs.readFileSync(file.absolutePath, "utf8");
    if (!/\bfetch\s*\(/.test(source)) continue;
    if (relativePath === "src/services/api/adapters/httpAdapter.ts") continue;

    directFetchViolations.push(relativePath);
  }

  if (directFetchViolations.length > 0) {
    fail(`Direct fetch usage is prohibited outside adapter:\n- ${directFetchViolations.join("\n- ")}`);
  }
}

function main() {
  if (!fs.existsSync(CLIENT_PATH)) {
    fail("api client not found.");
  }

  if (!fs.existsSync(ADAPTER_PATH)) {
    fail("http adapter not found.");
  }

  if (!fs.existsSync(COMMON_TYPES_PATH)) {
    fail("api common types not found.");
  }

  const clientSource = fs.readFileSync(CLIENT_PATH, "utf8");
  const adapterSource = fs.readFileSync(ADAPTER_PATH, "utf8");
  const commonTypesSource = fs.readFileSync(COMMON_TYPES_PATH, "utf8");

  assertSafeApiContract(commonTypesSource);
  assertClientSafeContract(clientSource);
  assertAdapterProtection(adapterSource);
  assertNoDirectFetchOutsideAdapter();

  process.stdout.write("API layer validation passed.\n");
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
