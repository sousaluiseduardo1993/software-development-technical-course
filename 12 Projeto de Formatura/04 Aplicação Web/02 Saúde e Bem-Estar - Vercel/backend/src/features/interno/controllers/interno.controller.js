import { AppError } from "#shared/errors/app-error.js";
import { env } from "#app/config/env.js";
import crypto from "crypto";
import { extrairTokenInterno } from "#features/interno/validators/interno.validators.js";

function hashSegredo(valor) {
  return crypto.createHash("sha256").update(String(valor || "")).digest();
}

function compararSegredoSeguro(recebido, esperado) {
  const hashRecebido = hashSegredo(recebido);
  const hashEsperado = hashSegredo(esperado);
  return crypto.timingSafeEqual(hashRecebido, hashEsperado);
}

async function executarComTokenInterno(req, res, executor) {
  if (!env.cronSecret) {
    throw new AppError("CRON_SECRET nao configurado.", 503, "TOKEN_JOB_AUSENTE");
  }

  const token = extrairTokenInterno(req);
  if (!token || !compararSegredoSeguro(token, env.cronSecret)) {
    throw new AppError("Acesso negado ao endpoint interno.", 401, "NAO_AUTORIZADO");
  }

  const resultado = await executor();
  return res.status(200).json({ sucesso: true, dados: { ...resultado, timestamp: new Date().toISOString() } });
}

export function criarInternoController({ internoService }) {
  return {
    async executarJobNotificacoes(req, res, next) {
      try {
        return await executarComTokenInterno(req, res, () => internoService.executarJobNotificacoes());
      } catch (erro) {
        return next(erro);
      }
    },

    async executarJobPurgeAdminSoftDelete(req, res, next) {
      try {
        return await executarComTokenInterno(req, res, () =>
          internoService.executarJobPurgeAdminSoftDelete()
        );
      } catch (erro) {
        return next(erro);
      }
    },

    async executarJobRetencaoSeguranca(req, res, next) {
      try {
        return await executarComTokenInterno(req, res, () =>
          internoService.executarJobRetencaoSeguranca()
        );
      } catch (erro) {
        return next(erro);
      }
    },
  };
}
