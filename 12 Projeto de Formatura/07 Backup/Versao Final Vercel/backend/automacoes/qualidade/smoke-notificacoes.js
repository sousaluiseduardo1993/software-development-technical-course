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

async function request(baseUrl, path, { method = "GET", token = "", body } = {}) {
  const headers = { Accept: "application/json", Connection: "close" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${baseUrl}${apiPath(path)}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get("content-type") || "";
  let data;
  if (contentType.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  return { status: res.status, data, headers: res.headers, contentType };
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

    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const email = `smoke_notif_${Date.now()}@example.com`;

    const cadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Smoke Notif", email, senha: "FixtureSenha#9-2026" },
    });
    assert(cadastro.status === 201, `Cadastro falhou: ${cadastro.status}`);
    const token = cadastro?.data?.dados?.token;
    assert(Boolean(token), "Cadastro nao retornou token.");

    const treino = await request(baseUrl, "/treinos", {
      method: "POST",
      token,
      body: {
        tipo: "Cardio",
        grupo_muscular: "pernas",
        duracao_min: 30,
        data_hora: "2026-03-01T10:00",
        observacao: "Teste smoke",
      },
    });
    assert(treino.status === 201, `/treinos POST retornou ${treino.status}`);

    const refeicao = await request(baseUrl, "/refeicoes", {
      method: "POST",
      token,
      body: {
        titulo: "Almoco",
        tipo_refeicao: "principal",
        calorias: 650,
        data_hora: "2026-03-01T12:30",
        descricao: "Arroz e frango",
      },
    });
    assert(refeicao.status === 201, `/refeicoes POST retornou ${refeicao.status}`);

    const habito = await request(baseUrl, "/habitos", {
      method: "POST",
      token,
      body: { titulo: "Meditar", horario: "07:00", ativo: true },
    });
    assert(habito.status === 201, `/habitos POST retornou ${habito.status}`);

    const agenda = await request(baseUrl, "/agenda", {
      method: "POST",
      token,
      body: {
        titulo: "Consulta",
        descricao: "Consulta de rotina",
        data_evento: "2026-03-05",
        hora_evento: "09:00",
      },
    });
    assert(agenda.status === 201, `/agenda POST retornou ${agenda.status}`);

    const meta = await request(baseUrl, "/hidratacao/meta", {
      method: "PUT",
      token,
      body: { meta_diaria_ml: 2500 },
    });
    assert(meta.status === 200, `/hidratacao/meta PUT retornou ${meta.status}`);

    const exportCsv = await request(baseUrl, "/exportacao/csv", { token });
    assert(exportCsv.status === 200, `/exportacao/csv GET retornou ${exportCsv.status}`);
    assert(exportCsv.contentType.includes("text/csv"), "Exportacao CSV nao retornou text/csv.");

    const listarNotificacoes = await request(baseUrl, "/notificacoes", { token });
    assert(listarNotificacoes.status === 200, `/notificacoes GET retornou ${listarNotificacoes.status}`);
    const itens = Array.isArray(listarNotificacoes?.data?.dados) ? listarNotificacoes.data.dados : [];
    assert(itens.length > 0, "GET /notificacoes deveria retornar itens > 0.");

    const resumoAntes = await request(baseUrl, "/notificacoes/resumo", { token });
    assert(resumoAntes.status === 200, `/notificacoes/resumo GET retornou ${resumoAntes.status}`);
    const naoLidasAntes = Number(resumoAntes?.data?.dados?.nao_lidas || 0);
    assert(naoLidasAntes > 0, "Resumo deveria retornar nao_lidas > 0.");

    const primeira = itens[0];
    assert(Boolean(primeira?.id), "Primeira notificacao sem id.");
    const markOne = await request(baseUrl, `/notificacoes/${primeira.id}/lida`, {
      method: "PUT",
      token,
    });
    assert(markOne.status === 200, `PUT /notificacoes/:id/lida retornou ${markOne.status}`);

    const resumoDepoisUm = await request(baseUrl, "/notificacoes/resumo", { token });
    assert(resumoDepoisUm.status === 200, "Falha no resumo apos marcar uma.");
    const naoLidasDepoisUm = Number(resumoDepoisUm?.data?.dados?.nao_lidas || 0);
    assert(
      naoLidasDepoisUm <= naoLidasAntes - 1,
      "nao_lidas deveria reduzir apos marcar notificacao individual."
    );

    const markAll = await request(baseUrl, "/notificacoes/lidas", { method: "PUT", token });
    assert(markAll.status === 200, `PUT /notificacoes/lidas retornou ${markAll.status}`);

    const resumoDepoisAll = await request(baseUrl, "/notificacoes/resumo", { token });
    assert(resumoDepoisAll.status === 200, "Falha no resumo apos marcar todas.");
    assert(
      Number(resumoDepoisAll?.data?.dados?.nao_lidas || 0) === 0,
      "nao_lidas deveria ser 0 apos marcar todas."
    );

    const limparLidas = await request(baseUrl, "/notificacoes/lidas", { method: "DELETE", token });
    assert(limparLidas.status === 200, `DELETE /notificacoes/lidas retornou ${limparLidas.status}`);

    const listarDepoisLimpeza = await request(baseUrl, "/notificacoes", { token });
    assert(listarDepoisLimpeza.status === 200, "Falha ao listar apos limpar lidas.");
    const itensDepois = Array.isArray(listarDepoisLimpeza?.data?.dados)
      ? listarDepoisLimpeza.data.dados
      : [];
    assert(
      itensDepois.every((item) => !item?.lida),
      "Apos limpar, nao deveriam restar notificacoes lidas."
    );

    console.log("Smoke de notificacoes concluido com sucesso.");
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no smoke de notificacoes:", formatarErroBanco(err));
  } else {
    console.error("Falha no smoke de notificacoes:", err?.message || err);
  }
  process.exitCode = 1;
});

