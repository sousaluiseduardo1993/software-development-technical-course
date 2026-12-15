import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";
import { criarRateLimiterAutenticacao } from "#app/middlewares/rate-limit.js";

export function criarRotasAutenticacao(container) {
  const router = express.Router();
  const { autenticacaoController, autenticacaoService, autenticacaoRepositorio } = container;

  const auth = criarMiddlewareAutenticacao({ autenticacaoService, autenticacaoRepositorio });
  const limitar = (scope) => criarRateLimiterAutenticacao(container.pool, scope);

  router.post("/cadastro", limitar("auth-register"), autenticacaoController.cadastrar);
  router.post("/login", limitar("auth-login"), autenticacaoController.login);
  router.post("/refresh", limitar("auth-refresh"), autenticacaoController.refresh);
  router.get("/eu", auth, autenticacaoController.eu);
  router.post("/logout", auth, autenticacaoController.logout);
  router.post("/esqueci-senha", limitar("auth-password-request"), autenticacaoController.esqueceuSenha);
  router.post("/redefinir-senha", limitar("auth-password-reset"), autenticacaoController.redefinirSenha);
  router.post("/confirmar-email", limitar("auth-email-confirm"), autenticacaoController.confirmarTrocaEmail);

  return router;
}
