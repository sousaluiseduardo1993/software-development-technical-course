import { chromium } from "playwright";

const frontendUrl = String(process.env.PRODUCTION_FRONTEND_URL || "").replace(/\/+$/, "");
const adminEmail = String(process.env.PRODUCTION_ADMIN_EMAIL || "").trim();
const adminPassword = String(process.env.PRODUCTION_ADMIN_PASSWORD || "");

if (!frontendUrl || !adminEmail || !adminPassword) {
  throw new Error(
    "Defina PRODUCTION_FRONTEND_URL, PRODUCTION_ADMIN_EMAIL e PRODUCTION_ADMIN_PASSWORD."
  );
}

const viewportWidths = [320, 768, 1024, 1440];

async function launchBrowser() {
  const attempts = process.platform === "win32"
    ? [{ channel: "msedge" }, { channel: "chrome" }, {}]
    : [{ channel: "chrome" }, {}];
  let lastError;

  for (const options of attempts) {
    try {
      return await chromium.launch({ headless: true, ...options });
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
}

const browser = await launchBrowser();

async function assertTotpAbsent(page, area) {
  const bodyText = await page.locator("body").innerText();
  if (/totp|autentica(?:ç|c)ão em dois fatores/i.test(bodyText)) {
    throw new Error(`Referência a TOTP encontrada em ${area}.`);
  }
}

try {
  const context = await browser.newContext({
    viewport: { width: viewportWidths[0], height: 900 },
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const response = await page.goto(frontendUrl, { waitUntil: "domcontentloaded" });
  if (!response || response.status() !== 200) {
    throw new Error(`Frontend indisponivel: HTTP ${response?.status() || "sem resposta"}.`);
  }

  const responsive = [];
  for (const width of viewportWidths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewportWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
    }));
    if (dimensions.documentWidth > dimensions.viewportWidth + 1) {
      throw new Error(
        `Overflow horizontal em ${width}px: documento=${dimensions.documentWidth}px.`
      );
    }
    responsive.push({ width, status: "PASS" });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${frontendUrl}/login`, { waitUntil: "domcontentloaded" });
  await assertTotpAbsent(page, "login");
  await page.getByLabel(/^E-mail/).fill(adminEmail);
  await page.getByLabel(/^Senha/).fill(adminPassword);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL("**/app/admin", { timeout: 30_000 });
  await page.getByRole("heading", { name: "Painel administrativo" }).waitFor();
  await assertTotpAbsent(page, "painel administrativo");

  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForURL("**/app/admin", { timeout: 30_000 });
  await page.getByRole("heading", { name: "Painel administrativo" }).waitFor();

  await page.goto(`${frontendUrl}/app/conta`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Configurações da conta" }).waitFor();
  await assertTotpAbsent(page, "Conta");

  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await page.waitForURL("**/login", { timeout: 30_000 });

  if (pageErrors.length) {
    throw new Error(`Erros de pagina: ${pageErrors.join(" | ")}`);
  }

  process.stdout.write(`${JSON.stringify({
    frontend: frontendUrl,
    publicAccess: "PASS",
    responsive,
    adminLogin: "PASS",
    sessionReload: "PASS",
    totpAbsent: "PASS",
    logout: "PASS",
  }, null, 2)}\n`);
} finally {
  await browser.close();
}
