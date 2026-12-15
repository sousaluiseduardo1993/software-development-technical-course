import { env, emProducao } from "#app/config/env.js";

function origemNormalizada(valor) {
  const bruto = String(valor || "").trim();
  if (!bruto) return "";
  try {
    return new URL(bruto).origin;
  } catch {
    return "";
  }
}

export function origemLocalDesenvolvimento(origem) {
  if (emProducao()) return false;
  const valor = String(origem || "").trim();
  if (!valor) return false;

  let url;
  try {
    url = new URL(valor);
  } catch {
    return false;
  }

  if (!["http:", "https:"].includes(url.protocol)) return false;
  if (!["localhost", "127.0.0.1"].includes(url.hostname)) return false;
  if (!url.port) return false;

  const porta = Number(url.port);
  if (!Number.isInteger(porta) || porta <= 0 || porta > 65535) return false;

  return true;
}

export function obterOrigensPermitidas() {
  const definidas = env.corsOrigins.map(origemNormalizada).filter(Boolean);
  if (definidas.length > 0) return definidas;

  const implicitas = [env.frontendUrl, env.appUrl].map(origemNormalizada).filter(Boolean);
  if (emProducao()) return implicitas;

  return [...new Set([
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "http://localhost:19006",
    "http://127.0.0.1:19006",
    ...implicitas,
  ])];
}
