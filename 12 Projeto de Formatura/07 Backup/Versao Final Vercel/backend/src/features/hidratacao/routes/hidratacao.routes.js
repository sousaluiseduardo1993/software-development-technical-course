import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasHidratacao(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.hidratacaoController.buscarHoje);
  router.post("/", container.hidratacaoController.adicionarConsumo);
  router.put("/meta", container.hidratacaoController.atualizarMeta);
  router.delete("/:id", container.hidratacaoController.remover);

  return router;
}
