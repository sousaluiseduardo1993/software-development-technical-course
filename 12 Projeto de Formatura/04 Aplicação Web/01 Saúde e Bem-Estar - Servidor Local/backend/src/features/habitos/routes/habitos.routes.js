import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasHabitos(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.habitosController.listar);
  router.post("/", container.habitosController.criar);
  router.put("/:id", container.habitosController.atualizar);
  router.delete("/:id", container.habitosController.remover);

  return router;
}
