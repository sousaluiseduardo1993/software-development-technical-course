import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasAgenda(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.agendaController.listar);
  router.post("/", container.agendaController.criar);
  router.put("/:id", container.agendaController.atualizar);
  router.delete("/:id", container.agendaController.remover);

  return router;
}
