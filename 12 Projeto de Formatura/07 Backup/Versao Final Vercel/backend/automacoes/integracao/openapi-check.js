import fs from "node:fs";
import path from "node:path";

const specPath = path.resolve("openapi.json");
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
const routeModules = Object.freeze({
  autenticacao: "/autenticacao",
  conta: "/conta",
  habitos: "/habitos",
  refeicoes: "/refeicoes",
  treinos: "/treinos",
  hidratacao: "/hidratacao",
  agenda: "/agenda",
  notificacoes: "/notificacoes",
  exportacao: "/exportacao",
  admin: "/admin",
  interno: "/interno",
});
const httpMethods = new Set(["get", "post", "put", "patch", "delete"]);

function normalizePath(prefix, routePath) {
  const suffix = routePath === "/" ? "" : routePath;
  return `${prefix}${suffix}`.replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, "{$1}");
}

function routesFromSource() {
  const operations = new Set();
  for (const [feature, prefix] of Object.entries(routeModules)) {
    const routeFile = path.resolve("src", "features", feature, "routes", `${feature}.routes.js`);
    const source = fs.readFileSync(routeFile, "utf8");
    const matcher = /router\.(get|post|put|patch|delete)\(\s*["'`]([^"'`]+)["'`]/g;
    for (const match of source.matchAll(matcher)) {
      operations.add(`${match[1]} ${normalizePath(prefix, match[2])}`);
    }
  }
  return operations;
}

function resolvePathItem(item) {
  if (!item?.$ref) return item || {};
  const name = String(item.$ref).split("/").at(-1);
  return spec.components?.pathItems?.[name] || {};
}

function routesFromSpec() {
  const operations = new Set();
  for (const [routePath, rawItem] of Object.entries(spec.paths || {})) {
    const item = resolvePathItem(rawItem);
    for (const method of Object.keys(item)) {
      if (httpMethods.has(method)) operations.add(`${method} ${routePath}`);
    }
  }
  return operations;
}

if (spec.openapi !== "3.1.0") throw new Error("OpenAPI deve usar a versao 3.1.0.");
if (spec.servers?.[0]?.url !== "/api/v1") throw new Error("OpenAPI deve declarar /api/v1.");
if (!spec.components?.schemas?.ErrorEnvelope?.properties?.requestId) {
  throw new Error("OpenAPI sem requestId no envelope de erro.");
}
const sourceRoutes = routesFromSource();
const specRoutes = routesFromSpec();
const missing = [...sourceRoutes].filter((operation) => !specRoutes.has(operation));
const extra = [...specRoutes].filter((operation) => !sourceRoutes.has(operation));
if (missing.length || extra.length) {
  const details = [
    ...missing.map((operation) => `ausente no OpenAPI: ${operation}`),
    ...extra.map((operation) => `sem rota Express: ${operation}`),
  ];
  throw new Error(`Divergencia entre Express e OpenAPI:\n- ${details.join("\n- ")}`);
}
console.log(
  `[openapi:check] Contrato valido com ${Object.keys(spec.paths).length} caminhos e ${specRoutes.size} operacoes.`
);
