import app from "#app/index.js";
import { pool } from "#database/connection.js";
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

async function request(baseUrl, path, { method = "GET", token = "", body, headers = {} } = {}) {
  const reqHeaders = { Accept: "application/json", ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;
  if (body !== undefined) reqHeaders["Content-Type"] = "application/json";

  const res = await fetch(`${baseUrl}${apiPath(path)}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : await res.text();

  return { status: res.status, data };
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

    const health = await request(baseUrl, "/health");
    assert(health.status === 200, `/health deveria retornar 200 e retornou ${health.status}`);

    const ready = await request(baseUrl, "/health/ready");
    assert(ready.status === 200, `/health/ready deveria retornar 200 e retornou ${ready.status}`);

    const habitosSemToken = await request(baseUrl, "/habitos");
    assert(
      [401, 403].includes(habitosSemToken.status),
      `/habitos sem token retornou ${habitosSemToken.status}`
    );

    const email = `smoke_${Date.now()}@example.com`;
    const cadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Smoke", email, senha: "FixtureSenha#9-2026" },
    });
    assert(cadastro.status === 201, `/autenticacao/cadastro retornou ${cadastro.status}`);
    assert(
      !("avatar_url" in (cadastro?.data?.dados?.usuario || {})),
      "Contrato de cadastro nao deve expor avatar_url."
    );
    assert(
      String(cadastro?.data?.dados?.usuario?.role || "") === "user",
      "Cadastro deve retornar role=user para usuario comum."
    );

    const token = cadastro?.data?.dados?.token;
    assert(Boolean(token), "Cadastro nao retornou token.");

    const eu = await request(baseUrl, "/autenticacao/eu", { token });
    assert(eu.status === 200, `/autenticacao/eu retornou ${eu.status}`);
    assert(!("avatar_url" in (eu?.data?.dados || {})), "Contrato /autenticacao/eu nao deve expor avatar_url.");
    assert(String(eu?.data?.dados?.role || "") === "user", "/autenticacao/eu deve retornar role=user.");

    const adminNegado = await request(baseUrl, "/admin/resumo", { token });
    assert(adminNegado.status === 403, `/admin/resumo para usuario comum retornou ${adminNegado.status}`);

    const alvoEmail = `smoke_target_${Date.now()}@example.com`;
    const alvoCadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Smoke Target", email: alvoEmail, senha: "FixtureSenha#9-2026" },
    });
    assert(alvoCadastro.status === 201, `Cadastro alvo retornou ${alvoCadastro.status}`);
    const alvoId = Number(alvoCadastro?.data?.dados?.usuario?.id);
    assert(Number.isFinite(alvoId) && alvoId > 0, "Cadastro alvo nao retornou usuario valido.");

    await pool.query(
      `UPDATE usuarios
       SET role = 'admin', token_versao = token_versao + 1
       WHERE email = $1`,
      [email]
    );

    const relogin = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email, senha: "FixtureSenha#9-2026" },
    });
    assert(relogin.status === 200, `Relogin admin retornou ${relogin.status}`);
    const adminToken = relogin?.data?.dados?.token;
    assert(Boolean(adminToken), "Relogin admin nao retornou token.");

    const adminResumo = await request(baseUrl, "/admin/resumo", { token: adminToken });
    assert(adminResumo.status === 200, `/admin/resumo para admin retornou ${adminResumo.status}`);

    const semStepUp = await request(baseUrl, `/admin/usuarios/${alvoId}/status`, {
      method: "PUT",
      token: adminToken,
      body: { status: "blocked", motivo: "bloqueio operacional de teste" },
    });
    assert(
      semStepUp.status === 403,
      `Acao critica sem step-up deveria retornar 403 e retornou ${semStepUp.status}`
    );

    const confirmarStepUp = await request(baseUrl, "/admin/step-up/confirmar-senha", {
      method: "POST",
      token: adminToken,
      body: { senha: "FixtureSenha#9-2026" },
    });
    assert(
      confirmarStepUp.status === 200,
      `Confirmacao de step-up retornou ${confirmarStepUp.status}`
    );
    const stepUpToken = String(confirmarStepUp?.data?.dados?.step_up_token || "");
    assert(Boolean(stepUpToken), "Confirmacao step-up nao retornou token.");
    const stepUpHeaders = { "X-Admin-Step-Up": stepUpToken };

    const bloquearConta = await request(baseUrl, `/admin/usuarios/${alvoId}/status`, {
      method: "PUT",
      token: adminToken,
      headers: stepUpHeaders,
      body: { status: "blocked", motivo: "bloqueio operacional de teste" },
    });
    assert(bloquearConta.status === 200, `Bloqueio de conta retornou ${bloquearConta.status}`);

    const loginBloqueado = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email: alvoEmail, senha: "FixtureSenha#9-2026" },
    });
    assert(loginBloqueado.status === 403, `Login bloqueado retornou ${loginBloqueado.status}`);

    const desbloquearConta = await request(baseUrl, `/admin/usuarios/${alvoId}/status`, {
      method: "PUT",
      token: adminToken,
      headers: stepUpHeaders,
      body: { status: "active", motivo: "desbloqueio operacional de teste" },
    });
    assert(desbloquearConta.status === 200, `Desbloqueio de conta retornou ${desbloquearConta.status}`);

    await pool.query(
      `INSERT INTO cobranca_faturas (usuario_id, data_fatura, valor_centavos, moeda, status, descricao)
       VALUES ($1, CURRENT_DATE, 1990, 'BRL', 'pending', 'Smoke admin invoice')`,
      [alvoId]
    );
    const [[faturaRow]] = await pool.query(
      "SELECT id FROM cobranca_faturas WHERE usuario_id = $1 ORDER BY id DESC LIMIT 1",
      [alvoId]
    );
    const faturaId = Number(faturaRow?.id);
    assert(Number.isFinite(faturaId) && faturaId > 0, "Nao foi possivel localizar fatura de teste.");

    const atualizarPlano = await request(baseUrl, `/admin/usuarios/${alvoId}/plano`, {
      method: "PUT",
      token: adminToken,
      headers: stepUpHeaders,
      body: { nivel: "pro", ciclo: "monthly", status: "active", motivo: "upgrade operacional de teste" },
    });
    assert(atualizarPlano.status === 200, `Ajuste de plano retornou ${atualizarPlano.status}`);

    const atualizarFatura = await request(baseUrl, `/admin/faturas/${faturaId}/status`, {
      method: "PUT",
      token: adminToken,
      headers: stepUpHeaders,
      body: { status: "paid", motivo: "conciliacao operacional de teste" },
    });
    assert(atualizarFatura.status === 200, `Ajuste de fatura retornou ${atualizarFatura.status}`);

    const softDelete = await request(baseUrl, `/admin/usuarios/${alvoId}`, {
      method: "DELETE",
      token: adminToken,
      headers: stepUpHeaders,
      body: {
        confirmacao: "EXCLUIR",
        email_confirmacao: alvoEmail,
        motivo: "soft delete operacional de teste",
      },
    });
    assert(softDelete.status === 200, `Soft delete retornou ${softDelete.status}`);

    const loginSoftDeleted = await request(baseUrl, "/autenticacao/login", {
      method: "POST",
      body: { email: alvoEmail, senha: "FixtureSenha#9-2026" },
    });
    assert(loginSoftDeleted.status === 403, `Login soft delete retornou ${loginSoftDeleted.status}`);

    const listarSoftDeleted = await request(
      baseUrl,
      "/admin/usuarios?status_conta=soft_deleted&incluir_excluidos=true",
      { token: adminToken }
    );
    assert(listarSoftDeleted.status === 200, `Filtro de usuarios soft delete retornou ${listarSoftDeleted.status}`);

    const restaurar = await request(baseUrl, `/admin/usuarios/${alvoId}/restaurar`, {
      method: "POST",
      token: adminToken,
      headers: stepUpHeaders,
      body: { motivo: "restauracao operacional de teste" },
    });
    assert(restaurar.status === 200, `Restauracao retornou ${restaurar.status}`);

    const resetSenha = await request(baseUrl, `/admin/usuarios/${alvoId}/resetar-senha`, {
      method: "POST",
      token: adminToken,
      headers: stepUpHeaders,
      body: { motivo: "reset operacional de teste", canal: "web" },
    });
    assert(resetSenha.status === 200, `Reset de senha admin retornou ${resetSenha.status}`);

    const auditoria = await request(baseUrl, "/admin/auditoria?acao=admin.usuario.soft_delete", {
      token: adminToken,
    });
    assert(auditoria.status === 200, `Listagem de auditoria retornou ${auditoria.status}`);

    const exportarAuditoria = await request(baseUrl, "/admin/auditoria/exportar", { token: adminToken });
    assert(
      exportarAuditoria.status === 200,
      `Exportacao de auditoria retornou ${exportarAuditoria.status}`
    );
    assert(
      String(exportarAuditoria.data || "").includes("acao"),
      "Exportacao de auditoria nao retornou conteudo CSV esperado."
    );

    console.log("Smoke concluido com sucesso.");
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no smoke:", formatarErroBanco(err));
  } else {
    console.error("Falha no smoke:", err?.message || err);
  }
  process.exitCode = 1;
});

