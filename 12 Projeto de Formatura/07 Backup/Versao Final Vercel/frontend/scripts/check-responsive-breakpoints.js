import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import {
  HARDENING_SCHEMA_VERSION,
  ROOT_DIR,
  fail,
  getHardeningRunId,
  nowIso,
  toPosix,
  writeJson,
} from "./hardening-utils.js";

const REQUIRED_WIDTHS = [320, 768, 1024, 1440];
const DIST_DIR = path.resolve(ROOT_DIR, "dist");
const EVIDENCE_DIR = path.resolve(ROOT_DIR, ".hardening", "responsive-evidence");
const ROUTES_TO_VALIDATE = Object.freeze([
  { name: "landing", path: "/" },
  { name: "login", path: "/login" },
  { name: "register", path: "/cadastro" },
]);

function mimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === ".html") return "text/html; charset=utf-8";
  if (extension === ".js") return "application/javascript; charset=utf-8";
  if (extension === ".css") return "text/css; charset=utf-8";
  if (extension === ".json") return "application/json; charset=utf-8";
  if (extension === ".svg") return "image/svg+xml";
  if (extension === ".png") return "image/png";
  if (extension === ".jpg" || extension === ".jpeg") return "image/jpeg";
  if (extension === ".webp") return "image/webp";
  if (extension === ".woff2") return "font/woff2";
  if (extension === ".woff") return "font/woff";
  return "application/octet-stream";
}

function resolveRequestFile(urlPath) {
  const decodedPath = decodeURIComponent(urlPath || "/");
  const normalizedPath = decodedPath === "/" ? "/index.html" : decodedPath;
  const absolutePath = path.resolve(DIST_DIR, `.${normalizedPath}`);
  if (!absolutePath.startsWith(DIST_DIR)) return "";
  if (fs.existsSync(absolutePath) && fs.statSync(absolutePath).isFile()) {
    return absolutePath;
  }
  return path.resolve(DIST_DIR, "index.html");
}

function startStaticServer() {
  if (!fs.existsSync(DIST_DIR)) {
    fail("dist/ not found. Run `npm run build` before responsive validation.");
  }

  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      const requestUrl = new URL(String(request.url || "/"), "http://127.0.0.1");
      const filePath = resolveRequestFile(requestUrl.pathname);
      if (!filePath) {
        response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Forbidden");
        return;
      }

      try {
        const payload = fs.readFileSync(filePath);
        response.writeHead(200, {
          "Content-Type": mimeType(filePath),
          "Cache-Control": "no-store",
        });
        response.end(payload);
      } catch {
        response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Internal server error");
      }
    });

    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("Failed to resolve responsive static server address."));
        return;
      }

      resolve({
        server,
        baseUrl: `http://127.0.0.1:${address.port}`,
      });
    });
  });
}

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    fail(
      "Playwright dependency is required for responsive validation. Install with `npm install --save-dev playwright`."
    );
  }
}

async function launchBrowser(playwright) {
  const launchAttempts =
    process.platform === "win32"
      ? [{ channel: "msedge" }, { channel: "chrome" }, {}]
      : [{ channel: "chrome" }, {}];

  let lastError = null;
  for (const attempt of launchAttempts) {
    try {
      return await playwright.chromium.launch({
        headless: true,
        ...attempt,
      });
    } catch (error) {
      lastError = error;
    }
  }

  const reason = lastError instanceof Error ? lastError.message : String(lastError || "unknown");
  fail(
    [
      "Unable to launch a headless browser for responsive checks.",
      "If Chromium is missing, run: npx playwright install chromium",
      `Launch error: ${reason}`,
    ].join("\n")
  );
}

function ensureEvidenceDir() {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
}

function heightForWidth(width) {
  if (width <= 360) return 740;
  if (width <= 768) return 880;
  if (width <= 1024) return 900;
  return 980;
}

async function collectRouteDiagnostics(page, width, routeConfig) {
  const diagnostics = await page.evaluate(() => {
    const root = document.documentElement;
    const body = document.body;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const scrollWidth = Math.max(root.scrollWidth, body?.scrollWidth || 0);
    const horizontalOverflowPx = Math.max(0, scrollWidth - viewportWidth);
    const overflowXRoot = window.getComputedStyle(root).overflowX;
    const overflowXBody = body ? window.getComputedStyle(body).overflowX : "visible";
    const overflowingElements = Array.from(document.querySelectorAll("*"))
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          id: element.id || "",
          className: typeof element.className === "string" ? element.className.slice(0, 120) : "",
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
        };
      })
      .filter((item) => item.left < -1 || item.right > viewportWidth + 1 || item.scrollWidth > item.clientWidth + 1)
      .slice(0, 12);

    const interactiveElements = Array.from(
      document.querySelectorAll(
        "a,button,input,select,textarea,[role='button'],[role='link'],[tabindex]:not([tabindex='-1'])"
      )
    );

    const clippedInteractive = [];
    const tinyInteractive = [];
    for (const element of interactiveElements) {
      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = element.getBoundingClientRect();
      const inViewport = rect.bottom > 0 && rect.top < viewportHeight;
      if (!inViewport) continue;

      if (rect.left < -1 || rect.right > viewportWidth + 1) {
        clippedInteractive.push({
          tag: element.tagName.toLowerCase(),
          text: String(element.textContent || "").trim().slice(0, 48),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }

      const tag = element.tagName.toLowerCase();
      const role = String(element.getAttribute("role") || "").toLowerCase();
      const shouldValidateTargetSize =
        tag === "button" ||
        tag === "input" ||
        tag === "select" ||
        tag === "textarea" ||
        role === "button" ||
        element.hasAttribute("data-app-action");

      if (shouldValidateTargetSize && (rect.width < 32 || rect.height < 32)) {
        tinyInteractive.push({
          tag,
          text: String(element.textContent || "").trim().slice(0, 48),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    }

    const textCandidates = Array.from(
      document.querySelectorAll("p,span,li,label,button,a,input,textarea,small")
    );
    let minFontSize = Number.POSITIVE_INFINITY;
    for (const element of textCandidates) {
      const style = window.getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const fontSize = Number.parseFloat(style.fontSize || "0");
      if (!Number.isFinite(fontSize) || fontSize <= 0) continue;
      if (fontSize < minFontSize) {
        minFontSize = fontSize;
      }
    }

    if (!Number.isFinite(minFontSize)) {
      minFontSize = 16;
    }

    return {
      viewportWidth,
      viewportHeight,
      horizontalOverflowPx,
      overflowXRoot,
      overflowXBody,
      overflowingElements,
      clippedInteractive: clippedInteractive.slice(0, 8),
      tinyInteractive: tinyInteractive.slice(0, 8),
      minFontSize,
    };
  });

  const issues = [];
  const alignmentPass =
    diagnostics.horizontalOverflowPx <= 1 && diagnostics.clippedInteractive.length === 0;
  const densityPass = diagnostics.tinyInteractive.length === 0;
  const readabilityPass = diagnostics.minFontSize >= 11;

  if (!alignmentPass) {
    issues.push(
      `overflow/clipping detectado (overflow=${diagnostics.horizontalOverflowPx}px, clipped=${diagnostics.clippedInteractive.length})`
    );
  }
  if (!densityPass) {
    issues.push(`alvos interativos pequenos detectados (${diagnostics.tinyInteractive.length})`);
  }
  if (!readabilityPass) {
    issues.push(`fonte minima abaixo do limiar (${diagnostics.minFontSize.toFixed(2)}px)`);
  }

  const screenshotName = `${width}-${routeConfig.name}.png`;
  const absoluteScreenshot = path.resolve(EVIDENCE_DIR, screenshotName);
  await page.screenshot({
    path: absoluteScreenshot,
    fullPage: true,
  });

  return {
    width,
    route: routeConfig.path,
    routeName: routeConfig.name,
    alignment: alignmentPass ? "PASS" : "FAIL",
    density: densityPass ? "PASS" : "FAIL",
    readability: readabilityPass ? "PASS" : "FAIL",
    issues,
    diagnostics,
    screenshot: toPosix(path.relative(ROOT_DIR, absoluteScreenshot)),
  };
}

async function collectResponsiveEvidence(baseUrl) {
  ensureEvidenceDir();
  const playwright = await loadPlaywright();
  const browser = await launchBrowser(playwright);

  try {
    const routeChecks = [];
    for (const width of REQUIRED_WIDTHS) {
      const context = await browser.newContext({
        viewport: {
          width,
          height: heightForWidth(width),
        },
      });
      await context.addInitScript(() => {
        window.__SBE_ENV__ = {
          VITE_API_BASE_URL: "https://api.example.test",
          VITE_BILLING_MODE: "disabled",
        };
      });
      const page = await context.newPage();
      page.setDefaultTimeout(45000);

      for (const routeConfig of ROUTES_TO_VALIDATE) {
        await page.goto(`${baseUrl}${routeConfig.path}`, { waitUntil: "networkidle" });
        await page.waitForSelector("#root", { state: "attached", timeout: 20000 });
        const evidence = await collectRouteDiagnostics(page, width, routeConfig);
        routeChecks.push(evidence);
      }

      await context.close();
    }

    return routeChecks;
  } finally {
    await browser.close();
  }
}

function buildChecklist(routeChecks) {
  return REQUIRED_WIDTHS.map((width) => {
    const widthChecks = routeChecks.filter((item) => item.width === width);
    const alignment = widthChecks.every((item) => item.alignment === "PASS") ? "PASS" : "FAIL";
    const density = widthChecks.every((item) => item.density === "PASS") ? "PASS" : "FAIL";
    const readability = widthChecks.every((item) => item.readability === "PASS") ? "PASS" : "FAIL";

    return {
      width,
      alignment,
      density,
      readability,
      evidenceFiles: widthChecks.map((item) => item.screenshot),
      issues: widthChecks.flatMap((item) =>
        item.issues.map((issue) => `${item.routeName} (${item.route}): ${issue}`)
      ),
    };
  });
}

async function main() {
  const runId = getHardeningRunId();
  const { server, baseUrl } = await startStaticServer();

  try {
    const routeChecks = await collectResponsiveEvidence(baseUrl);
    const checklist = buildChecklist(routeChecks);
    const missing = REQUIRED_WIDTHS.filter((width) => !checklist.some((item) => item.width === width));

    const payload = {
      schemaVersion: HARDENING_SCHEMA_VERSION,
      artifact: "ResponsiveChecklist",
      runId,
      generatedAt: nowIso(),
      requiredWidths: REQUIRED_WIDTHS,
      checklist,
      routeChecks,
      missing,
    };

    const outputPath = writeJson(".hardening/responsive-checklist.json", payload);
    writeJson(".hardening/responsive-checklist.meta.json", {
      schemaVersion: HARDENING_SCHEMA_VERSION,
      artifact: "ResponsiveChecklistMeta",
      runId,
      generatedAt: payload.generatedAt,
      routeChecks: routeChecks.length,
      rows: checklist.length,
    });

    const markdownLines = [
      "# Responsive Final Checklist",
      "",
      `Generated at: ${payload.generatedAt}`,
      "",
      "| Width | Alignment | Density | Readability |",
      "| --- | --- | --- | --- |",
      ...checklist.map(
        (item) => `| ${item.width}px | ${item.alignment} | ${item.density} | ${item.readability} |`
      ),
      "",
      "## Evidence",
      ...checklist.map(
        (item) =>
          `- ${item.width}px: ${item.evidenceFiles.length ? item.evidenceFiles.join(", ") : "no evidence"}`
      ),
    ];

    fs.writeFileSync(
      path.resolve(ROOT_DIR, ".hardening/responsive-checklist.md"),
      `${markdownLines.join("\n")}\n`,
      "utf8"
    );

    process.stdout.write(`Responsive checklist generated: ${toPosix(path.relative(ROOT_DIR, outputPath))}\n`);
    for (const item of checklist) {
      process.stdout.write(
        `- ${item.width}px | alignment=${item.alignment} density=${item.density} readability=${item.readability}\n`
      );
    }

    const failedRows = checklist.filter(
      (item) => item.alignment !== "PASS" || item.density !== "PASS" || item.readability !== "PASS"
    );
    if (missing.length > 0 || failedRows.length > 0) {
      const details = [
        ...missing.map((width) => `missing width evidence: ${width}px`),
        ...failedRows.flatMap((row) =>
          row.issues.length > 0
            ? row.issues.map((issue) => `${row.width}px: ${issue}`)
            : [`${row.width}px: checklist status failed`]
        ),
      ];
      fail(`Responsive validation failed:\n- ${details.join("\n- ")}`);
    }

    process.stdout.write("Responsive breakpoint validation passed.\n");
  } finally {
    server.close();
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
