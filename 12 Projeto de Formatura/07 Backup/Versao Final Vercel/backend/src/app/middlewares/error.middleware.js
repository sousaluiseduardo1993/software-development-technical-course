import { AppError, paraAppError } from "#shared/errors/app-error.js";
import { emProducao } from "#app/config/env.js";
import { logger } from "#shared/logging/logger.js";

const CODIGOS_ERRO_DB = new Set([
  "28P01",
  "3D000",
  "53300",
  "57P01",
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
]);

function normalizarErro(erro) {
  if (erro?.name === "TokenExpiredError" || erro?.name === "JsonWebTokenError") {
    return new AppError("Token invalido ou expirado.", 401, "TOKEN_INVALIDO");
  }

  if (erro instanceof SyntaxError && erro?.status === 400 && "body" in erro) {
    return new AppError("JSON invalido.", 400, "VALIDACAO_DADOS");
  }

  if (CODIGOS_ERRO_DB.has(String(erro?.code || ""))) {
    return new AppError("Banco de dados indisponivel.", 503, "DB_INDISPONIVEL");
  }

  if (String(erro?.code || "") === "23505") {
    return new AppError("Registro duplicado.", 409, "CONFLITO_DADOS");
  }

  if (String(erro?.code || "") === "P0001" && String(erro?.message || "").startsWith("QUOTA_EXCEDIDA:")) {
    const [, recurso, limite] = String(erro.message).split(":");
    return new AppError(
      `Limite do plano atingido para ${recurso}.`,
      409,
      "QUOTA_EXCEDIDA",
      { recurso, limite: Number(limite || 0) }
    );
  }

  return paraAppError(erro);
}

export function middlewareErro(erro, req, res, next) {
  const appError = normalizarErro(erro);
  const erroInterno = appError.status >= 500;
  const deveMascararMensagem = erroInterno && appError.codigo !== "DB_INDISPONIVEL";
  const mensagem = deveMascararMensagem ? "Erro interno no servidor." : appError.message;
  const detalhes = erroInterno || emProducao() ? null : appError.detalhes;

  if (erroInterno) {
    logger.error("[erro_interno]", {
      metodo: req?.method,
      rota: req?.originalUrl || req?.url,
      codigo: appError.codigo,
      status: appError.status,
      requestId: req?.id,
      mensagemOriginal: appError.message,
      headers: {
        authorization: req?.headers?.authorization ? "[REDACTED]" : "",
        "x-job-token": req?.headers?.["x-job-token"] ? "[REDACTED]" : "",
      },
      stack: erro?.stack || null,
    });
  }

  return res.status(appError.status).json({
    sucesso: false,
    erro: {
      codigo: appError.codigo,
      mensagem,
      detalhes,
    },
    requestId: req?.id || null,
  });
}

export function asyncHandler(fn) {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (erro) {
      next(erro);
    }
  };
}
