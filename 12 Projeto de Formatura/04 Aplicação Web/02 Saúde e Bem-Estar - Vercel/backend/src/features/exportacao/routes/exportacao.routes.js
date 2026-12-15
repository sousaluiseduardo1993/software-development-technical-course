import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasExportacao(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.get("/csv", auth, container.exportacaoController.exportarCsv);
  router.get("/pdf", auth, container.exportacaoController.exportarPdf);

  return router;
}
