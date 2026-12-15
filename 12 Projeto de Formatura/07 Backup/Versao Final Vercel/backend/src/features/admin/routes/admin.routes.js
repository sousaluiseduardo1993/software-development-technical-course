import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";
import { criarRateLimiterAdminStepUp } from "#app/middlewares/rate-limit.js";
import { criarMiddlewareStepUp, exigirAdmin } from "#app/middlewares/admin.middleware.js";

export function criarRotasAdmin(container) {
  const router = express.Router();
  const { adminController, adminService, autenticacaoService, autenticacaoRepositorio } = container;
  const auth = criarMiddlewareAutenticacao({ autenticacaoService, autenticacaoRepositorio });
  const rateLimiterStepUp = criarRateLimiterAdminStepUp(container.pool);
  const exigirStepUp = criarMiddlewareStepUp({ adminService });

  router.use(auth, exigirAdmin);

  router.post("/step-up/confirmar-senha", rateLimiterStepUp, adminController.confirmarSenhaStepUp);

  router.get("/resumo", adminController.resumo);
  router.get("/usuarios", adminController.listarUsuarios);
  router.get("/usuarios/:id", adminController.obterUsuarioDetalhe);
  router.get("/usuarios/:id/diagnostico", adminController.obterUsuarioDiagnostico);
  router.post("/usuarios/:id/manutencao/preflight", adminController.preflightManutencao);

  router.put("/usuarios/:id/papel", exigirStepUp, adminController.atualizarPapel);
  router.put("/usuarios/:id/status", exigirStepUp, adminController.atualizarStatusConta);
  router.post("/usuarios/:id/restaurar", exigirStepUp, adminController.restaurarUsuario);
  router.post("/usuarios/:id/sessoes/revogar-todas", exigirStepUp, adminController.revogarSessoes);
  router.post("/usuarios/:id/resetar-senha", exigirStepUp, adminController.resetarSenhaUsuario);
  router.delete("/usuarios/:id", exigirStepUp, adminController.excluirUsuario);
  router.put("/usuarios/:id/manutencao/notificacoes/marcar-lidas", exigirStepUp, adminController.marcarNotificacoesLidas);
  router.delete("/usuarios/:id/manutencao/notificacoes/lidas", exigirStepUp, adminController.excluirNotificacoesLidas);
  router.delete("/usuarios/:id/manutencao/logins", exigirStepUp, adminController.excluirHistoricoLogins);
  router.delete("/usuarios/:id/manutencao/sessoes-revogadas", exigirStepUp, adminController.excluirSessoesRevogadas);
  router.post("/usuarios/:id/manutencao/limpeza-dados", exigirStepUp, adminController.limparDadosUsuario);

  router.post("/administradores/convidar", exigirStepUp, adminController.convidarAdministrador);

  router.put("/usuarios/:id/plano", exigirStepUp, adminController.atualizarPlanoUsuario);
  router.put("/faturas/:id/status", exigirStepUp, adminController.atualizarStatusFatura);

  router.get("/auditoria/exportar", adminController.exportarAuditoria);
  router.get("/auditoria", adminController.listarAuditoria);

  return router;
}
