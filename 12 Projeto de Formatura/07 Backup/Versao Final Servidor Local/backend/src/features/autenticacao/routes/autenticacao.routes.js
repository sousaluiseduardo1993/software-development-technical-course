import express from "express";
import { criarMiddlewareAutenticacao } from "#app/middlewares/autenticacao.middleware.js";

export function criarRotasAutenticacao(container) {
  const router = express.Router();
  const { autenticacaoController, autenticacaoService, autenticacaoRepositorio } = container;

  const auth = criarMiddlewareAutenticacao({ autenticacaoService, autenticacaoRepositorio });

  router.post("/cadastro", autenticacaoController.cadastrar);
  router.post("/login", autenticacaoController.login);
  router.get("/eu", auth, autenticacaoController.eu);
  router.post("/logout", auth, autenticacaoController.logout);
  router.post("/esqueci-senha", autenticacaoController.esqueceuSenha);
  router.post("/redefinir-senha", autenticacaoController.redefinirSenha);
  router.post("/confirmar-email", autenticacaoController.confirmarTrocaEmail);

  return router;
}
