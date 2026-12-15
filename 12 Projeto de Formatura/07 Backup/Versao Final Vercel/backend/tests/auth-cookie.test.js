import assert from "node:assert/strict";
import test from "node:test";
import { criarAutenticacaoController } from "../src/features/autenticacao/controllers/autenticacao.controller.js";
import { env } from "../src/app/config/env.js";

const usuario = {
  id: 7,
  nome: "Pessoa",
  email: "pessoa@example.test",
  role: "user",
  status_conta: "active",
};

function criarResposta() {
  return {
    statusCode: 200,
    body: null,
    cookies: [],
    cleared: [],
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    cookie(name, value, options) {
      this.cookies.push({ name, value, options });
      return this;
    },
    clearCookie(name, options) {
      this.cleared.push({ name, options });
      return this;
    },
  };
}

async function executar(handler, req) {
  const res = criarResposta();
  let error = null;
  await handler(req, res, (nextError) => {
    error = nextError;
  });
  assert.equal(error, null);
  return res;
}

test("cadastro, login e refresh mantem refresh token somente no cookie HttpOnly", async () => {
  const sessao = { token: "access-token", refreshToken: "refresh-secret", usuario };
  const controller = criarAutenticacaoController({
    autenticacaoService: {
      cadastrar: async () => sessao,
      login: async () => sessao,
      renovarSessao: async () => sessao,
    },
  });

  const casos = [
    [controller.cadastrar, { body: {}, headers: {} }, 201],
    [controller.login, { body: {}, headers: {} }, 200],
    [
      controller.refresh,
      { body: {}, headers: { cookie: `${env.refreshCookieName}=refresh-anterior` } },
      200,
    ],
  ];

  for (const [handler, req, status] of casos) {
    const res = await executar(handler, req);
    assert.equal(res.statusCode, status);
    assert.equal(res.body.dados.refreshToken, undefined);
    assert.deepEqual(res.body.dados, { token: "access-token", usuario });
    assert.equal(res.cookies.length, 1);
    assert.equal(res.cookies[0].name, env.refreshCookieName);
    assert.equal(res.cookies[0].value, "refresh-secret");
    assert.equal(res.cookies[0].options.httpOnly, true);
    assert.equal(res.cookies[0].options.path, "/api/v1/autenticacao");
  }
});

test("/autenticacao/eu retorna apenas o usuario e nao altera cookies", async () => {
  const controller = criarAutenticacaoController({
    autenticacaoService: { eu: async () => usuario },
  });
  const res = await executar(controller.eu, { usuario: { id: 7 }, headers: {} });

  assert.deepEqual(res.body.dados, usuario);
  assert.equal(res.cookies.length, 0);
  assert.equal(res.cleared.length, 0);
});

test("logout revoga a sessao e limpa o refresh cookie", async () => {
  const controller = criarAutenticacaoController({
    autenticacaoService: { logout: async () => ({ mensagem: "Sessao encerrada." }) },
  });
  const res = await executar(controller.logout, {
    usuario: { id: 7, jti: "session-jti" },
    headers: {},
  });

  assert.equal(res.cleared.length, 1);
  assert.equal(res.cleared[0].name, env.refreshCookieName);
  assert.equal(res.cleared[0].options.httpOnly, true);
});
