import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasConta(container) {
  const router = express.Router();
  const auth = criarMiddlewareAutenticacao({
    autenticacaoService: container.autenticacaoService,
    autenticacaoRepositorio: container.autenticacaoRepositorio,
  });

  router.use(auth);
  router.get("/", container.contaController.obterConta);
  router.put("/perfil", container.contaController.atualizarPerfil);
  router.put("/email", container.contaController.solicitarTrocaEmail);
  router.post("/seguranca/senha", container.contaController.trocarSenha);
  router.delete("/seguranca/logins", container.contaController.limparHistoricoLogins);
  router.get("/sessoes", container.contaController.listarSessoes);
  router.delete("/sessoes/:id", container.contaController.revogarSessao);
  router.delete("/sessoes", container.contaController.revogarTodasSessoes);
  router.put("/notificacoes", container.contaController.atualizarPreferenciasNotificacao);
  router.post("/plano/upgrade", container.contaController.upgradePlano);
  router.post("/plano/cancelar", container.contaController.cancelarPlano);
  router.delete("/faturas", container.contaController.limparHistoricoFaturas);
  router.get("/faturas/:id/pdf", container.contaController.baixarFaturaPdf);
  router.delete("/", container.contaController.excluirConta);

  return router;
}
