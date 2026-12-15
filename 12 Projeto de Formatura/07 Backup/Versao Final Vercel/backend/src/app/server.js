import crypto from "node:crypto";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { AppError } from "#shared/errors/app-error.js";
import { respostaSucesso } from "#shared/http/response.js";
import { middlewareErro } from "#app/middlewares/error.middleware.js";
import { sanitizarObjeto } from "#shared/sanitize/sanitize.js";
import { obterOrigensPermitidas, origemLocalDesenvolvimento } from "#app/config/app.js";
import { env } from "#app/config/env.js";
import { registrarRotas } from "#app/routes/index.js";
import { SchemaNotReadyError, validarSchemaPronto } from "#database/schema-contract.js";

function sanitizarRequisicao(req, chave) {
  const atual = req[chave];
  if (atual == null || typeof atual !== "object") return;

  const sanitizado = sanitizarObjeto(atual);

  try {
    req[chave] = sanitizado;
  } catch {
    if (Array.isArray(atual) || !atual || typeof atual !== "object") return;
    const fallback = sanitizado && typeof sanitizado === "object" ? sanitizado : {};
    for (const campo of Object.keys(atual)) {
      delete atual[campo];
    }
    Object.assign(atual, fallback);
  }
}

function requestIdValido(value) {
  return /^[a-zA-Z0-9._:-]{8,128}$/.test(String(value || ""));
}

export function criarServidor(container) {
  const app = express();

  if (env.trustProxy) {
    app.set("trust proxy", 1);
  }

  const origens = new Set(obterOrigensPermitidas());

  app.use(
    cors({
      origin(origem, callback) {
        if (!origem) return callback(null, true);
        if (origens.has(origem)) return callback(null, true);
        if (origemLocalDesenvolvimento(origem)) return callback(null, true);
        return callback(new AppError("Origem nao permitida.", 403, "ORIGEM_NAO_PERMITIDA"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-Admin-Step-Up", "X-Job-Token", "X-Request-ID"],
      exposedHeaders: ["X-Total-Count", "X-Request-ID"],
    })
  );

  app.use(helmet());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    const received = req.headers["x-request-id"];
    req.id = requestIdValido(received) ? String(received) : crypto.randomUUID();
    res.setHeader("X-Request-ID", req.id);
    next();
  });

  app.use((req, res, next) => {
    sanitizarRequisicao(req, "body");
    sanitizarRequisicao(req, "params");
    sanitizarRequisicao(req, "query");
    next();
  });

  registrarRotas(app, container);

  app.get("/health", (req, res) => {
    return respostaSucesso(
      res,
      {
        status: "OK",
        api: "Saúde e Bem-Estar API",
        timestamp: new Date().toISOString(),
      },
      null,
      200
    );
  });

  app.get("/health/ready", async (req, res, next) => {
    try {
      const schema = await validarSchemaPronto(container.pool);
      return respostaSucesso(
        res,
        {
          status: "READY",
          db: "ok",
          migration: schema.migration.latestVersion,
          timestamp: new Date().toISOString(),
        },
        null,
        200
      );
    } catch (erro) {
      if (erro instanceof SchemaNotReadyError) {
        return next(new AppError("Schema do banco ainda nao esta pronto.", 503, "SCHEMA_NAO_PRONTO"));
      }
      return next(erro);
    }
  });

  app.use((req, res, next) => {
    next(new AppError("Rota nao encontrada.", 404, "ROTA_NAO_ENCONTRADA"));
  });

  app.use(middlewareErro);

  return app;
}
