import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasTreinos(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.treinosController.listar);
  router.post("/", container.treinosController.criar);
  router.put("/:id", container.treinosController.atualizar);
  router.delete("/:id", container.treinosController.remover);

  return router;
}
