import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasNotificacoes(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.notificacoesController.listar);
  router.get("/resumo", container.notificacoesController.resumo);
  router.put("/:id/lida", container.notificacoesController.marcarComoLida);
  router.put("/lidas", container.notificacoesController.marcarTodasComoLidas);
  router.delete("/lidas", container.notificacoesController.limparLidas);

  return router;
}
