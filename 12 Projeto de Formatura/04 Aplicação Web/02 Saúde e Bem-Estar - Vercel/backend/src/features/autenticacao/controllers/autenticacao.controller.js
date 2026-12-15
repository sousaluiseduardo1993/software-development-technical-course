import { asyncHandler } from "#app/middlewares/error.middleware.js";
import { respostaSucesso } from "#shared/http/response.js";
import { emProducao, env } from "#app/config/env.js";

function lerCookie(req, nome) {
  const cookies = String(req.headers.cookie || "").split(";");
  for (const cookie of cookies) {
    const [key, ...value] = cookie.trim().split("=");
    if (key === nome) return decodeURIComponent(value.join("="));
  }
  return "";
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: emProducao(),
    sameSite: emProducao() ? "none" : "lax",
    path: "/api/v1/autenticacao",
    maxAge: env.refreshTokenTtlDays * 24 * 60 * 60 * 1000,
  };
}

function responderSessao(res, dados, status = 200) {
  const { refreshToken, ...publicData } = dados;
  if (!refreshToken) {
    throw new Error("Refresh token ausente ao criar a sessao.");
  }
  res.cookie(env.refreshCookieName, refreshToken, cookieOptions());
  return respostaSucesso(res, publicData, null, status);
}

export function criarAutenticacaoController({ autenticacaoService }) {
  return {
    cadastrar: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.cadastrar(req.body || {}, req);
      return responderSessao(res, dados, 201);
    }),

    login: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.login(req.body || {}, req);
      return responderSessao(res, dados);
    }),

    eu: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.eu(req.usuario.id);
      return respostaSucesso(res, dados);
    }),

    refresh: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.renovarSessao(lerCookie(req, env.refreshCookieName));
      return responderSessao(res, dados);
    }),

    logout: asyncHandler(async (req, res) => {
      const dados = await autenticacaoService.logout(req.usuario.id, req.usuario.jti);
      res.clearCookie(env.refreshCookieName, cookieOptions());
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
