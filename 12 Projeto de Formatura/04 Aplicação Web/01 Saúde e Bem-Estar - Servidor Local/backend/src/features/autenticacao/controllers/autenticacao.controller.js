import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";

export function criarAutenticacaoController({ autenticacaoService }) {
  return {
    cadastrar: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.cadastrar(req.body || {}, req);
      return respostaSucesso(res, dados, null, 201);
    }),

    login: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.login(req.body || {}, req);
      return respostaSucesso(res, dados);
    }),

    eu: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.eu(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    logout: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.logout(req.usuario.id, req.usuario.jti);
      return respostaSucesso(res, dados);
    }),

    esqueceuSenha: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.esqueceuSenha(req.body || {});
      return respostaSucesso(res, dados);
    }),

    redefinirSenha: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.redefinirSenha(req.body || {});
      return respostaSucesso(res, dados);
    }),

    confirmarTrocaEmail: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.confirmarTrocaEmail(req.body || {});
      return respostaSucesso(res, dados);
    }),
  };
}
