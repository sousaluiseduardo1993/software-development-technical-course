import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasRefeicoes(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.refeicoesController.listar);
  router.post("/", container.refeicoesController.criar);
  router.put("/:id", container.refeicoesController.atualizar);
  router.delete("/:id", container.refeicoesController.remover);

  return router;
}
