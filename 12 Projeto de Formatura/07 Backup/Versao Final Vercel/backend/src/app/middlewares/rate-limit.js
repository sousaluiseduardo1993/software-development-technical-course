import crypto from "node:crypto";
import { env } from "#app/config/env.js";

const STATUS_LIMITE = 429;
const CODIGO_LIMITE = "LIMITE_REQUISICOES_EXCEDIDO";

function clientKey(req, scope) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = forwarded || req.ip || req.socket?.remoteAddress || "unknown";
  return `${scope}:${crypto.createHash("sha256").update(String(ip)).digest("hex")}`;
}

function criarRateLimiter({ pool, scope, windowMs, max, mensagem }) {
  if (!pool) throw new Error(`Pool obrigatorio para rate limit distribuido: ${scope}.`);

  return async function rateLimiter(req, res, next) {
    try {
      const key = clientKey(req, scope);
      const [rows] = await pool.query(
        `INSERT INTO rate_limit_buckets (chave, contador, janela_expira_em, atualizado_em)
         VALUES ($1, 1, NOW() + ($2::bigint * INTERVAL '1 millisecond'), NOW())
         ON CONFLICT (chave) DO UPDATE SET
           contador = CASE
             WHEN rate_limit_buckets.janela_expira_em <= NOW() THEN 1
             ELSE rate_limit_buckets.contador + 1
           END,
           janela_expira_em = CASE
             WHEN rate_limit_buckets.janela_expira_em <= NOW()
               THEN NOW() + ($2::bigint * INTERVAL '1 millisecond')
             ELSE rate_limit_buckets.janela_expira_em
           END,
           atualizado_em = NOW()
         RETURNING contador, janela_expira_em`,
        [key, windowMs]
      );
      const count = Number(rows[0]?.contador || 0);
      const resetAt = new Date(rows[0]?.janela_expira_em || Date.now() + windowMs);
      res.setHeader("RateLimit-Limit", String(max));
      res.setHeader("RateLimit-Remaining", String(Math.max(0, max - count)));
      res.setHeader("RateLimit-Reset", String(Math.max(0, Math.ceil((resetAt.getTime() - Date.now()) / 1000))));
      if (count <= max) return next();

      return res.status(STATUS_LIMITE).json({
        sucesso: false,
        erro: { codigo: CODIGO_LIMITE, mensagem, detalhes: null },
        requestId: req.id || null,
      });
    } catch (error) {
      return next(error);
    }
  };
}

export function criarRateLimiterAutenticacao(pool, scope = "auth") {
  return criarRateLimiter({
    pool,
    scope,
    windowMs: env.rateLimitAuthWindowMs,
    max: env.rateLimitAuthMax,
    mensagem: "Muitas tentativas de autenticacao. Tente novamente em instantes.",
  });
}

export function criarRateLimiterAdminStepUp(pool) {
  return criarRateLimiter({
    pool,
    scope: "admin-step-up",
    windowMs: env.rateLimitAdminStepUpWindowMs,
    max: env.rateLimitAdminStepUpMax,
    mensagem: "Muitas tentativas de confirmacao de senha administrativa.",
  });
}

export function criarRateLimiterInterno(pool) {
  return criarRateLimiter({
    pool,
    scope: "internal",
    windowMs: env.rateLimitInternalWindowMs,
    max: env.rateLimitInternalMax,
    mensagem: "Limite de requisicoes internas excedido.",
  });
}
