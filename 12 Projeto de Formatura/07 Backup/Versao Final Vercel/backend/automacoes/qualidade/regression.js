import app from "#app/index.js";
import { pool } from "#database/connection.js";
import crypto from "node:crypto";
import {
  formatarErroBanco,
  validarConexaoDb,
  validarSchemaEssencial,
} from "../compartilhado/db-utils.js";

function assert(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

function apiPath(path) {
  return path.startsWith("/health") ? path : `/api/v1${path}`;
}

async function request(baseUrl, path, { method = "GET", token = "", body, headers = {}, timeoutMs = 12000 } = {}) {
  const reqHeaders = { Accept: "application/json", Connection: "close", ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;

  let payload = undefined;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    reqHeaders["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  } else if (isFormData) {
    payload = body;
  }

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);

  try {
    const res = await fetch(`${baseUrl}${apiPath(path)}`, {
      method,
      headers: reqHeaders,
      body: payload,
      signal: ctl.signal,
    });

    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await res.json() : await res.text();

    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  let server = null;

  try {
    await validarConexaoDb(pool);
    await validarSchemaEssencial(pool);

    server = app.listen(0);

    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    const endereco = server.address();
    const baseUrl = `http://127.0.0.1:${endereco.port}`;

    const email = `reg_${Date.now()}@example.com`;
    const cadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Regression", email, senha: "FixtureSenha#9-2026" },
    });
    assert(cadastro.status === 201, `Cadastro inicial falhou: ${cadastro.status}`);
    assert(
      !("avatar_url" in (cadastro?.data?.dados?.usuario || {})),
      "Contrato de cadastro nao deve expor avatar_url."
    );
    assert(
      String(cadastro?.data?.dados?.usuario?.role || "") === "user",
      "Cadastro deve retornar role=user para usuario comum."
    );

    const token = cadastro?.data?.dados?.token;
    assert(Boolean(token), "Cadastro inicial nao retornou token.");

    const eu = await request(baseUrl, "/autenticacao/eu", { token });
    assert(eu.status === 200, `/autenticacao/eu retornou ${eu.status}`);
    assert(String(eu?.data?.dados?.role || "") === "user", "/autenticacao/eu deve retornar role=user.");

    const adminNegado = await request(baseUrl, "/admin/resumo", { token });
    assert(adminNegado.status === 403, `/admin/resumo para usuario comum retornou ${adminNegado.status}`);

    const casos = [
      {
        nome: "paginacao_invalida",
        exec: () => request(baseUrl, "/habitos?pagina=abc&limite=xyz", { token }),
        esperado: 400,
      },
      {
        nome: "agenda_data_hora_invalidas",
        exec: () =>
          request(baseUrl, "/agenda", {
            method: "POST",
            token,
            body: { titulo: "Evento", data_evento: "x", hora_evento: "99:99" },
          }),
        esperado: 400,
      },
      {
        nome: "refeicao_calorias_invalidas",
        exec: () =>
          request(baseUrl, "/refeicoes", {
            method: "POST",
            token,
            body: { titulo: "Almoco", calorias: "abc" },
          }),
        esperado: 400,
      },
      {
        nome: "treino_duracao_invalida",
        exec: () =>
          request(baseUrl, "/treinos", {
            method: "POST",
            token,
            body: { tipo: "Cardio", duracao_min: "abc" },
          }),
        esperado: 400,
      },
      {
        nome: "sessao_id_invalido",
        exec: () => request(baseUrl, "/conta/sessoes/abc", { method: "DELETE", token }),
        esperado: 400,
      },
      {
        nome: "fatura_id_invalido",
        exec: () => request(baseUrl, "/conta/faturas/abc/pdf", { token }),
        esperado: 400,
      },
      {
        nome: "cors_origem_negada",
        exec: () =>
          request(baseUrl, "/health", {
            headers: { Origin: "http://malicious.example.com" },
          }),
        esperado: 403,
      },
      {
        nome: "notificacoes_status_invalido",
        exec: () => request(baseUrl, "/notificacoes?status=invalid", { token }),
        esperado: 400,
      },
      {
        nome: "notificacoes_categoria_invalida",
        exec: () => request(baseUrl, "/notificacoes?categoria=@@@", { token }),
        esperado: 400,
      },
      {
        nome: "notificacoes_id_invalido",
        exec: () => request(baseUrl, "/notificacoes/abc/lida", { method: "PUT", token }),
        esperado: 400,
      },
      {
        nome: "exportacao_csv_sem_autenticacao",
        exec: () => request(baseUrl, "/exportacao/csv"),
        esperado: [401, 403],
      },
      {
        nome: "exportacao_pdf_sem_autenticacao",
        exec: () => request(baseUrl, "/exportacao/pdf"),
        esperado: [401, 403],
      },
    ];

    for (const caso of casos) {
      const resp = await caso.exec();
      const esperados = Array.isArray(caso.esperado) ? caso.esperado : [caso.esperado];
      assert(
        esperados.includes(resp.status),
        `${caso.nome}: esperado ${esperados.join(" ou ")}, recebido ${resp.status}`
      );
    }

    const internoGet = await request(baseUrl, "/interno/jobs/notificacoes", { method: "GET" });
    assert(
      internoGet.status === 404,
      `/interno/jobs/notificacoes via GET deveria retornar 404 e retornou ${internoGet.status}`
    );

    const cronSecret = String(process.env.CRON_SECRET || "").trim();
    if (cronSecret) {
      const internoHeaderInvalido = await request(baseUrl, "/interno/jobs/notificacoes", {
        method: "POST",
        headers: { Authorization: "Basic token_invalido" },
      });
      assert(
        internoHeaderInvalido.status === 400,
        `interno_auth_header_invalido: esperado 400 e recebeu ${internoHeaderInvalido.status}`
      );

      const internoTokenIncorreto = await request(baseUrl, "/interno/jobs/notificacoes", {
        method: "POST",
        headers: { "x-job-token": `${cronSecret}_invalido` },
      });
      assert(
        internoTokenIncorreto.status === 401,
        `interno_token_incorreto: esperado 401 e recebeu ${internoTokenIncorreto.status}`
      );

      const internoTokenCorreto = await request(baseUrl, "/interno/jobs/notificacoes", {
        method: "POST",
        headers: { "x-job-token": cronSecret },
      });
      assert(
        internoTokenCorreto.status === 200,
        `interno_token_correto: esperado 200 e recebeu ${internoTokenCorreto.status}`
      );

      const retencaoTokenCorreto = await request(baseUrl, "/interno/jobs/security-retention", {
        method: "POST",
        headers: { "x-job-token": cronSecret },
      });
      assert(
        retencaoTokenCorreto.status === 200,
        `security_retention_token_correto: esperado 200 e recebeu ${retencaoTokenCorreto.status}`
      );
    } else {
      const internoSemSegredo = await request(baseUrl, "/interno/jobs/notificacoes", {
        method: "POST",
      });
      assert(
        internoSemSegredo.status === 503,
        `interno_sem_cron_secret: esperado 503 e recebeu ${internoSemSegredo.status}`
      );
    }

    const alvoEmail = `reg_target_${Date.now()}@example.com`;
    const alvoCadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Regression Target", email: alvoEmail, senha: "FixtureSenha#9-2026" },
    });
    assert(alvoCadastro.status === 201, `Cadastro alvo regression falhou: ${alvoCadastro.status}`);
    const alvoId = Number(alvoCadastro?.data?.dados?.usuario?.id);
    assert(Number.isFinite(alvoId) && alvoId > 0, "Cadastro alvo regression nao retornou usuario valido.");

    await pool.query(
      `UPDATE usuarios
       SET role = 'admin', token_versao = token_versao + 1
       WHERE email = $1`,
      [email]
    );
    const reloginAdmin = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email, senha: "FixtureSenha#9-2026" },
    });
    assert(reloginAdmin.status === 200, `Relogin admin regression retornou ${reloginAdmin.status}`);
    const adminToken = reloginAdmin?.data?.dados?.token;
    assert(Boolean(adminToken), "Relogin admin regression nao retornou token.");

    const stepUpInvalido = await request(baseUrl, `/admin/usuarios/${alvoId}/status`, {
      method: "PUT",
      token: adminToken,
      headers: { "X-Admin-Step-Up": "token-invalido" },
      body: { status: "blocked", motivo: "bloqueio de regression" },
    });
    assert(
      stepUpInvalido.status === 403,
      `step_up_invalido: esperado 403 e recebeu ${stepUpInvalido.status}`
    );

    const stepUpValido = await request(baseUrl, "/admin/step-up/confirmar-senha", {
      method: "POST",
      token: adminToken,
      body: { senha: "FixtureSenha#9-2026" },
    });
    assert(stepUpValido.status === 200, `step_up_confirmacao: esperado 200 e recebeu ${stepUpValido.status}`);
    const stepUpToken = String(stepUpValido?.data?.dados?.step_up_token || "");
    assert(Boolean(stepUpToken), "step_up_confirmacao nao retornou token.");

    const conviteSemStepUp = await request(baseUrl, "/admin/administradores/convidar", {
      method: "POST",
      token: adminToken,
      body: { email: alvoEmail },
    });
    assert(
      conviteSemStepUp.status === 403,
      `convite_admin_sem_step_up: esperado 403 e recebeu ${conviteSemStepUp.status}`
    );

    const conviteComStepUp = await request(baseUrl, "/admin/administradores/convidar", {
      method: "POST",
      token: adminToken,
      headers: { "X-Admin-Step-Up": stepUpToken },
      body: { email: alvoEmail },
    });
    assert(
      conviteComStepUp.status === 200,
      `convite_admin_com_step_up: esperado 200 e recebeu ${conviteComStepUp.status}`
    );

    const softDeleteSemConfirmacao = await request(baseUrl, `/admin/usuarios/${alvoId}`, {
      method: "DELETE",
      token: adminToken,
      headers: { "X-Admin-Step-Up": stepUpToken },
      body: {
        confirmacao: "INVALIDO",
        email_confirmacao: alvoEmail,
        motivo: "tentativa invalida de exclusao",
      },
    });
    assert(
      softDeleteSemConfirmacao.status === 400,
      `soft_delete_confirmacao_invalida: esperado 400 e recebeu ${softDeleteSemConfirmacao.status}`
    );

    const authFlowEmail = `reg_auth_${Date.now()}@example.com`;
    const authFlowCadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Regression Auth", email: authFlowEmail, senha: "FixtureSenha#9-2026" },
    });
    assert(authFlowCadastro.status === 201, `Cadastro auth flow falhou: ${authFlowCadastro.status}`);
    const authFlowId = Number(authFlowCadastro?.data?.dados?.usuario?.id);
    const authFlowTokenAntigo = String(authFlowCadastro?.data?.dados?.token || "");
    assert(Number.isFinite(authFlowId) && authFlowId > 0, "Cadastro auth flow nao retornou usuario valido.");
    assert(Boolean(authFlowTokenAntigo), "Cadastro auth flow nao retornou token.");

    const resetToken = `reset_${crypto.randomBytes(24).toString("hex")}`;
    const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
    await pool.query(
      `INSERT INTO tokens_redefinicao_senha (usuario_id, token_hash, expira_em, usado)
       VALUES ($1, $2, NOW() + INTERVAL '1 hour', FALSE)`,
      [authFlowId, resetTokenHash]
    );

    const redefinicao = await request(baseUrl, "/autenticacao/redefinir-senha", {
      method: "POST",
      body: { token: resetToken, nova_senha: "NovaSenhaForte#2026" },
    });
    assert(redefinicao.status === 200, `redefinir_senha: esperado 200 e recebeu ${redefinicao.status}`);

    const sessaoAntigaRevogada = await request(baseUrl, "/conta", { token: authFlowTokenAntigo });
    assert(
      sessaoAntigaRevogada.status === 401,
      `sessao_apos_reset: esperado 401 e recebeu ${sessaoAntigaRevogada.status}`
    );

    const loginNovaSenha = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email: authFlowEmail, senha: "NovaSenhaForte#2026" },
    });
    assert(loginNovaSenha.status === 200, `login_nova_senha: esperado 200 e recebeu ${loginNovaSenha.status}`);

    const confirmToken = `confirm_${crypto.randomBytes(24).toString("hex")}`;
    const confirmTokenHash = crypto.createHash("sha256").update(confirmToken).digest("hex");
    const confirmedEmail = `reg_confirmed_${Date.now()}@example.com`;
    await pool.query("UPDATE usuarios SET email_pendente = $1 WHERE id = $2", [confirmedEmail, authFlowId]);
    await pool.query(
      `INSERT INTO tokens_confirmacao_email (usuario_id, novo_email, token_hash, expira_em, usado)
       VALUES ($1, $2, $3, NOW() + INTERVAL '1 hour', FALSE)`,
      [authFlowId, confirmedEmail, confirmTokenHash]
    );

    const confirmacaoEmail = await request(baseUrl, "/autenticacao/confirmar-email", {
      method: "POST",
      body: { token: confirmToken },
    });
    assert(
      confirmacaoEmail.status === 200,
      `confirmar_email: esperado 200 e recebeu ${confirmacaoEmail.status}`
    );

    const loginEmailConfirmado = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email: confirmedEmail, senha: "NovaSenhaForte#2026" },
    });
    assert(
      loginEmailConfirmado.status === 200,
      `login_email_confirmado: esperado 200 e recebeu ${loginEmailConfirmado.status}`
    );
    const authFlowTokenAtual = String(loginEmailConfirmado?.data?.dados?.token || "");

    const logout = await request(baseUrl, "/autenticacao/logout", {
      method: "POST",
      token: authFlowTokenAtual,
    });
    assert(logout.status === 200, `logout: esperado 200 e recebeu ${logout.status}`);

    const sessaoAposLogout = await request(baseUrl, "/conta", { token: authFlowTokenAtual });
    assert(
      sessaoAposLogout.status === 401,
      `sessao_apos_logout: esperado 401 e recebeu ${sessaoAposLogout.status}`
    );

    const limiteAuth = Number(process.env.RATE_LIMIT_AUTH_MAX || 10);
    assert(Number.isFinite(limiteAuth) && limiteAuth > 0, "RATE_LIMIT_AUTH_MAX invalido para regression.");
    let statusRateLimit = null;

    for (let tentativa = 0; tentativa <= limiteAuth; tentativa += 1) {
      const resposta = await request(baseUrl, "/autenticacao/login", {
        method: "POST",
        body: { email, senha: "senha_incorreta_123" },
      });
      statusRateLimit = resposta.status;
      if (statusRateLimit === 429) break;
    }

    assert(
      statusRateLimit === 429,
      `rate_limit_auth: esperado 429 apos exceder limite e recebeu ${statusRateLimit}`
    );

    const conta = await request(baseUrl, "/conta", { token: adminToken });
    assert(conta.status === 200, `/conta retornou ${conta.status}`);
    assert(!("avatar_url" in (conta?.data?.dados?.perfil || {})), "Contrato /conta nao deve expor avatar_url.");

    console.log("Regression concluido com sucesso.");
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no regression:", formatarErroBanco(err));
  } else {
    console.error("Falha no regression:", err?.message || err);
  }
  process.exitCode = 1;
});

