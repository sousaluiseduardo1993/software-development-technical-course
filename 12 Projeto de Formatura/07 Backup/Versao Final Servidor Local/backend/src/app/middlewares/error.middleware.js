import { AppError, paraAppError } from "#shared/errors/app-error.js";
import { emProducao } from "#app/config/env.js";
import { logger } from "#shared/logging/logger.js";

const CODIGOS_ERRO_DB = new Set([
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR",
  "ER_CON_COUNT_ERROR",
  "PROTOCOL_CONNECTION_LOST",
  "ECONNREFUSED",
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
    codigo: appError.codigo,
    mensagem,
    detalhes,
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
