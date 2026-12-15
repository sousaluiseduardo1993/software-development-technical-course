import app from "#app/index.js";
import { pool } from "#database/connection.js";
import { formatarErroBanco, validarConexaoDb } from "../compartilhado/db-utils.js";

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
  const data = contentType.includes("application/json") ? await res.json() : await res.text();
  return { status: res.status, data };
}

async function run() {
  let server = null;

  try {
    await validarConexaoDb(pool);

    const [tableRows] = await pool.query(
      `SELECT table_name
         FROM information_schema.tables
        WHERE table_schema = current_schema()
          AND table_name IN ('notificacoes', 'conta_preferencias_notificacao', 'usuarios')`
    );
    const tableSet = new Set(tableRows.map((row) => String(row.table_name || row.TABLE_NAME || "")));

    assert(tableSet.has("notificacoes"), "Tabela notificacoes nao encontrada.");
    assert(tableSet.has("usuarios"), "Tabela usuarios nao encontrada.");
    assert(tableSet.has("conta_preferencias_notificacao"), "Tabela conta_preferencias_notificacao nao encontrada.");

    const [columnRows] = await pool.query(
      `SELECT column_name
         FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'notificacoes'
          AND column_name IN ('categoria', 'origem_modulo', 'origem_id', 'chave_dedupe')`
    );

    const columnSet = new Set(columnRows.map((row) => String(row.column_name || row.COLUMN_NAME || "")));
    const metadataCompleta = ["categoria", "origem_modulo", "origem_id", "chave_dedupe"].every((col) =>
      columnSet.has(col)
    );

    const [counts] = await pool.query(
      `SELECT u.id AS usuario_id, u.email, COUNT(n.id) AS total_notificacoes
         FROM usuarios u
         LEFT JOIN notificacoes n ON n.usuario_id = u.id
        GROUP BY u.id, u.email
        ORDER BY u.id ASC`
    );

    console.log("Resumo atual por usuario:");
    for (const row of counts) {
      console.log(`- usuario_id=${row.usuario_id} email=${row.email} notificacoes=${row.total_notificacoes}`);
    }

    console.log(`Metadados completos na tabela notificacoes: ${metadataCompleta ? "sim" : "nao"}`);

    server = app.listen(0);
    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    const email = `doctor_notif_${Date.now()}@example.com`;

    const cadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Doctor Notif", email, senha: "FixtureSenha#9-2026" },
    });
    assert(cadastro.status === 201, `Cadastro falhou no doctor: ${cadastro.status}`);
    const token = cadastro?.data?.dados?.token;
    assert(Boolean(token), "Cadastro no doctor nao retornou token.");

    const criarHabito = await request(baseUrl, "/habitos", {
      method: "POST",
      token,
      body: { titulo: "Ler 10 paginas", horario: "07:30", ativo: true },
    });
    assert(criarHabito.status === 201, `/habitos POST retornou ${criarHabito.status}`);

    const listarNotificacoes = await request(baseUrl, "/notificacoes", { token });
    assert(listarNotificacoes.status === 200, `/notificacoes GET retornou ${listarNotificacoes.status}`);
    const itens = Array.isArray(listarNotificacoes?.data?.dados) ? listarNotificacoes.data.dados : [];
    assert(itens.length > 0, "Doctor nao encontrou notificacoes apos criar habito.");

    const resumo = await request(baseUrl, "/notificacoes/resumo", { token });
    assert(resumo.status === 200, `/notificacoes/resumo GET retornou ${resumo.status}`);
    assert(Number(resumo?.data?.dados?.nao_lidas || 0) > 0, "Resumo deveria ter notificacoes nao lidas > 0.");

    const markAll = await request(baseUrl, "/notificacoes/lidas", { method: "PUT", token });
    assert(markAll.status === 200, `/notificacoes/lidas PUT retornou ${markAll.status}`);

    const limpar = await request(baseUrl, "/notificacoes/lidas", { method: "DELETE", token });
    assert(limpar.status === 200, `/notificacoes/lidas DELETE retornou ${limpar.status}`);

    console.log("Doctor de notificacoes concluido com sucesso.");
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no doctor de notificacoes:", formatarErroBanco(err));
  } else {
    console.error("Falha no doctor de notificacoes:", err?.message || err);
  }
  process.exitCode = 1;
});

