import rateLimit from "express-rate-limit";
import { env } from "#app/config/env.js";

const STATUS_LIMITE = 429;
const CODIGO_LIMITE = "LIMITE_REQUISICOES_EXCEDIDO";

function criarRateLimiter({ windowMs, max, mensagem }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler(req, res) {
      return res.status(STATUS_LIMITE).json({
        sucesso: false,
        codigo: CODIGO_LIMITE,
        mensagem,
        detalhes: null,
      });
    },
  });
}

export function criarRateLimiterAutenticacao() {
  return criarRateLimiter({
    windowMs: env.rateLimitAuthWindowMs,
    max: env.rateLimitAuthMax,
    mensagem: "Muitas tentativas de autenticacao. Tente novamente em instantes.",
  });
}

export function criarRateLimiterAdminStepUp() {
  return criarRateLimiter({
    windowMs: env.rateLimitAdminStepUpWindowMs,
    max: env.rateLimitAdminStepUpMax,
    mensagem: "Muitas tentativas de confirmacao de senha administrativa.",
  });
}

export function criarRateLimiterInterno() {
  return criarRateLimiter({
    windowMs: env.rateLimitInternalWindowMs,
    max: env.rateLimitInternalMax,
    mensagem: "Limite de requisicoes internas excedido.",
  });
}
