const METADATA_COLUMNS = ["categoria", "origem_modulo", "origem_id", "chave_dedupe"];
let cachedCapabilities = null;

function toInt(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : fallback;
}

function toBoolean(value, fallback = true) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  const normalized = String(value ?? "").trim().toLowerCase();
  if (["1", "true", "yes", "sim", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "nao", "off"].includes(normalized)) return false;
  return fallback;
}

function adicionarParametro(values, value) {
  values.push(value);
  return `$${values.length}`;
}

async function carregarCapabilities(pool) {
  if (cachedCapabilities) return cachedCapabilities;
  const placeholders = METADATA_COLUMNS.map((_, index) => `$${index + 1}`).join(", ");
  const [rows] = await pool.query(
    `SELECT column_name FROM information_schema.columns
     WHERE table_schema = current_schema()
       AND table_name = 'notificacoes'
       AND column_name IN (${placeholders})`,
    METADATA_COLUMNS
  );
  const found = new Set(rows.map((row) => String(row.column_name || "")));
  cachedCapabilities = {
    categoria: found.has("categoria"),
    origemModulo: found.has("origem_modulo"),
    origemId: found.has("origem_id"),
    chaveDedupe: found.has("chave_dedupe"),
  };
  return cachedCapabilities;
}

function selectFields(capabilities) {
  const fields = ["id", "titulo", "mensagem", "tipo", "lida", "data_envio"];
  fields.push(capabilities.categoria ? "categoria" : "NULL AS categoria");
  fields.push(capabilities.origemModulo ? "origem_modulo" : "NULL AS origem_modulo");
  fields.push(capabilities.origemId ? "origem_id" : "NULL AS origem_id");
  fields.push(capabilities.chaveDedupe ? "chave_dedupe" : "NULL AS chave_dedupe");
  return fields.join(", ");
}

function buildWhere(usuarioId, filters = {}, capabilities = {}) {
  const values = [];
  const clauses = [`usuario_id = ${adicionarParametro(values, usuarioId)}`];
  const status = String(filters.status || "all").trim().toLowerCase();
  const categoria = String(filters.categoria || "").trim().toLowerCase();
  const tipo = String(filters.tipo || "").trim().toLowerCase();
  if (status === "unread") clauses.push("lida = FALSE");
  if (categoria) {
    clauses.push(`${capabilities.categoria ? "categoria" : "tipo"} = ${adicionarParametro(values, categoria)}`);
  }
  if (tipo) clauses.push(`tipo = ${adicionarParametro(values, tipo)}`);
  return { whereSql: clauses.join(" AND "), values };
}

export function criarNotificacoesRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao, filters = {}) {
      const capabilities = await carregarCapabilities(pool);
      const { whereSql, values } = buildWhere(usuarioId, filters, capabilities);
      const fields = selectFields(capabilities);
      let paginationSql = "";
      if (paginacao.usarPaginacao) {
        const limite = adicionarParametro(values, paginacao.limite);
        const offset = adicionarParametro(values, paginacao.offset);
        paginationSql = ` LIMIT ${limite} OFFSET ${offset}`;
      }
      const [rows] = await pool.query(
        `SELECT ${fields} FROM notificacoes WHERE ${whereSql}
         ORDER BY data_envio DESC, id DESC${paginationSql}`,
        values
      );
      return rows;
    },

    async contar(usuarioId, filters = {}) {
      const capabilities = await carregarCapabilities(pool);
      const { whereSql, values } = buildWhere(usuarioId, filters, capabilities);
      const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM notificacoes WHERE ${whereSql}`, values);
      return Number(rows[0]?.total || 0);
    },

    async contarNaoLidas(usuarioId, filters = {}) {
      return this.contar(usuarioId, { ...filters, status: "unread" });
    },

    async buscarPorId(usuarioId, id) {
      const capabilities = await carregarCapabilities(pool);
      const [rows] = await pool.query(
        `SELECT ${selectFields(capabilities)} FROM notificacoes
         WHERE id = $1 AND usuario_id = $2 LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async marcarComoLida(usuarioId, id) {
      const [result] = await pool.query(
        "UPDATE notificacoes SET lida = TRUE WHERE id = $1 AND usuario_id = $2",
        [id, usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async marcarTodasComoLidas(usuarioId) {
      const [result] = await pool.query(
        "UPDATE notificacoes SET lida = TRUE WHERE usuario_id = $1 AND lida = FALSE",
        [usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async limparLidas(usuarioId) {
      const [result] = await pool.query("DELETE FROM notificacoes WHERE usuario_id = $1 AND lida = TRUE", [usuarioId]);
      return Number(result.affectedRows || 0);
    },

    async limparLidasAntigas(retentionDays = 30) {
      const days = Math.max(1, toInt(retentionDays, 30));
      const [result] = await pool.query(
        "DELETE FROM notificacoes WHERE lida = TRUE AND data_envio < NOW() - ($1::integer * INTERVAL '1 day')",
        [days]
      );
      return Number(result.affectedRows || 0);
    },

    async usuarioAceitaCategoria(usuarioId, categoria) {
      const normalizada = String(categoria || "").trim().toLowerCase();
      if (!normalizada) return true;
      const [rows] = await pool.query(
        "SELECT categorias_json FROM conta_preferencias_notificacao WHERE usuario_id = $1 LIMIT 1",
        [usuarioId]
      );
      const categorias = rows?.[0]?.categorias_json;
      if (!categorias || typeof categorias !== "object") return true;
      if (!Object.prototype.hasOwnProperty.call(categorias, normalizada)) return true;
      return toBoolean(categorias[normalizada], true);
    },

    async buscarPorChaveDedupe(usuarioId, chaveDedupe) {
      const capabilities = await carregarCapabilities(pool);
      if (!capabilities.chaveDedupe || !String(chaveDedupe || "").trim()) return null;
      const [rows] = await pool.query(
        `SELECT ${selectFields(capabilities)} FROM notificacoes
         WHERE usuario_id = $1 AND chave_dedupe = $2 ORDER BY id DESC LIMIT 1`,
        [usuarioId, String(chaveDedupe).trim()]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload = {}) {
      const capabilities = await carregarCapabilities(pool);
      const titulo = String(payload.titulo || "").trim();
      const mensagem = String(payload.mensagem || "").trim();
      if (!titulo || !mensagem) return null;

      const columns = ["usuario_id", "titulo", "mensagem", "tipo"];
      const values = [usuarioId, titulo, mensagem, String(payload.tipo || "sistema").trim().toLowerCase() || "sistema"];
      if (capabilities.categoria) {
        columns.push("categoria");
        values.push(String(payload.categoria || "produto").trim().toLowerCase() || "produto");
      }
      if (capabilities.origemModulo) {
        columns.push("origem_modulo");
        values.push(String(payload.origem_modulo || "").trim() || null);
      }
      if (capabilities.origemId) {
        columns.push("origem_id");
        values.push(toInt(payload.origem_id, 0) || null);
      }
      const chaveDedupe = String(payload.chave_dedupe || "").trim() || null;
      if (capabilities.chaveDedupe) {
        columns.push("chave_dedupe");
        values.push(chaveDedupe);
      }

      const params = values.map((_, index) => `$${index + 1}`).join(", ");
      const conflito = capabilities.chaveDedupe && chaveDedupe
        ? " ON CONFLICT (usuario_id, chave_dedupe) DO NOTHING"
        : "";
      const [result] = await pool.query(
        `INSERT INTO notificacoes (${columns.join(", ")}) VALUES (${params})${conflito} RETURNING id`,
        values
      );
      if (result.insertId) return this.buscarPorId(usuarioId, result.insertId);
      return chaveDedupe ? this.buscarPorChaveDedupe(usuarioId, chaveDedupe) : null;
    },
  };
}
