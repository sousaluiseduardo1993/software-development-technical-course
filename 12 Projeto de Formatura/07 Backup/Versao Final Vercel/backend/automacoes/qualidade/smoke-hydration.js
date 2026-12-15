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

async function request(
  baseUrl,
  path,
  { method = "GET", token = "", body, headers = {}, timeoutMs = 12000 } = {}
) {
  const reqHeaders = { Accept: "application/json", Connection: "close", ...headers };
  if (token) reqHeaders.Authorization = `Bearer ${token}`;

  let payload = undefined;
  if (body !== undefined) {
    reqHeaders["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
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

function assertHydrationShape(payload, contexto) {
  assert(payload && typeof payload === "object", `${contexto}: payload ausente.`);
  assert(Number.isFinite(Number(payload.id)), `${contexto}: campo 'id' invalido.`);
  assert(Number.isFinite(Number(payload.meta_diaria_ml)), `${contexto}: campo 'meta_diaria_ml' invalido.`);
  assert(Number.isFinite(Number(payload.consumido_ml)), `${contexto}: campo 'consumido_ml' invalido.`);
}

async function validarTabelasHidratacao() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS total
       FROM information_schema.tables
      WHERE table_schema = current_schema()
        AND table_name IN ('hidratacao_diaria', 'hidratacao_logs')`
  );
  const total = Number(rows?.[0]?.total || 0);
  assert(total === 2, `Schema de hidratacao incompleto: ${total}/2 tabelas encontradas.`);
}

async function run() {
  let server = null;

  try {
    await validarConexaoDb(pool);
    await validarSchemaEssencial(pool);
    await validarTabelasHidratacao();

    server = app.listen(0);

    await new Promise((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });

    const endereco = server.address();
    const baseUrl = `http://127.0.0.1:${endereco.port}`;

    const email = `hyd_smoke_${Date.now()}@example.com`;
    const cadastro = await request(baseUrl, "/autenticacao/cadastro", {
      method: "POST",
      body: { nome: "Hydration Smoke", email, senha: "FixtureSenha#9-2026" },
    });
    assert(cadastro.status === 201, `Cadastro inicial falhou: ${cadastro.status}`);

    const token = cadastro?.data?.dados?.token;
    assert(Boolean(token), "Cadastro nao retornou token.");

    const leituraInicial = await request(baseUrl, "/hidratacao", { token });
    assert(leituraInicial.status === 200, `GET /hidratacao retornou ${leituraInicial.status}`);
    const estadoInicial = leituraInicial?.data?.dados;
    assertHydrationShape(estadoInicial, "GET /hidratacao");

    const incrementoMl = 250;
    const consumoAdd = await request(baseUrl, "/hidratacao", {
      method: "POST",
      token,
      body: { quantidade_ml: incrementoMl },
    });
    assert(consumoAdd.status === 201, `POST /hidratacao (+250) retornou ${consumoAdd.status}`);
    const estadoPosAdd = consumoAdd?.data?.dados;
    assertHydrationShape(estadoPosAdd, "POST /hidratacao (+250)");
    assert(
      Number(estadoPosAdd.consumido_ml) === Number(estadoInicial.consumido_ml) + incrementoMl,
      "POST /hidratacao nao incrementou o consumo corretamente."
    );

    const novaMetaMl = 2600;
    const atualizacaoMeta = await request(baseUrl, "/hidratacao/meta", {
      method: "PUT",
      token,
      body: { meta_diaria_ml: novaMetaMl },
    });
    assert(atualizacaoMeta.status === 200, `PUT /hidratacao/meta retornou ${atualizacaoMeta.status}`);
    const estadoPosMeta = atualizacaoMeta?.data?.dados;
    assertHydrationShape(estadoPosMeta, "PUT /hidratacao/meta");
    assert(
      Number(estadoPosMeta.meta_diaria_ml) === novaMetaMl,
      "PUT /hidratacao/meta nao atualizou o valor esperado."
    );

    const consumoNegativoGrande = await request(baseUrl, "/hidratacao", {
      method: "POST",
      token,
      body: { quantidade_ml: -99999 },
    });
    assert(
      consumoNegativoGrande.status === 201,
      `POST /hidratacao (-99999) retornou ${consumoNegativoGrande.status}`
    );
    const estadoPosConsumoNegativo = consumoNegativoGrande?.data?.dados;
    assertHydrationShape(estadoPosConsumoNegativo, "POST /hidratacao (-99999)");
    assert(
      Number(estadoPosConsumoNegativo.consumido_ml) === 0,
      "POST /hidratacao com valor negativo deveria manter consumido_ml em 0."
    );
    assert(
      Number(estadoPosConsumoNegativo.meta_diaria_ml) === novaMetaMl,
      "POST /hidratacao negativo nao deveria alterar a meta diaria."
    );

    console.log("Smoke de hidratacao concluido com sucesso.");
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await pool.end();
  }
}

run().catch((err) => {
  if (err?.code || err?.errno) {
    console.error("Falha no smoke de hidratacao:", formatarErroBanco(err));
  } else {
    console.error("Falha no smoke de hidratacao:", err?.message || err);
  }
  process.exitCode = 1;
});

