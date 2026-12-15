const METADATA_COLUMNS = ["categoria", "origem_modulo", "origem_id", "chave_dedupe"];
let cachedCapabilities = null;

function toInt(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : fallback;
}

function toBoolean(value, fallback = true) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "boolean") return value;

  if (typeof value === "number") {
    if (value === 1) return true;
    if (value === 0) return false;
  }

  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "sim", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "nao", "off"].includes(normalized)) return false;
  return fallback;
}

async function carregarCapabilities(pool) {
  if (cachedCapabilities) return cachedCapabilities;

  const placeholders = METADATA_COLUMNS.map(() => "?").join(", ");
  const filtroSchema = "table_schema = DATABASE()";

  const [rows] = await pool.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE ${filtroSchema}
        AND table_name = 'notificacoes'
        AND column_name IN (${placeholders})`,
    METADATA_COLUMNS
  );

  const found = new Set(rows.map((row) => String(row.column_name || row.COLUMN_NAME || "")));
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

function normalizarFiltros(filters = {}) {
  const statusRaw = String(filters.status || "all").trim().toLowerCase();
  const status = statusRaw === "unread" ? "unread" : "all";
  const categoria = String(filters.categoria || "").trim().toLowerCase();
  const tipo = String(filters.tipo || "").trim().toLowerCase();
  return { status, categoria, tipo };
}

function buildWhere(usuarioId, filters = {}, capabilities = {}) {
  const normalized = normalizarFiltros(filters);
  const clauses = ["usuario_id = ?"];
  const values = [usuarioId];

  if (normalized.status === "unread") {
    clauses.push("lida = FALSE");
  }

  if (normalized.categoria) {
    if (capabilities.categoria) {
      clauses.push("categoria = ?");
    } else {
      clauses.push("tipo = ?");
    }
    values.push(normalized.categoria);
  }

  if (normalized.tipo) {
    clauses.push("tipo = ?");
    values.push(normalized.tipo);
  }

  return { whereSql: clauses.join(" AND "), values };
}

export function criarNotificacoesRepositorio({ pool }) {
  return {
    async listar(usuarioId, paginacao, filters = {}) {
      const capabilities = await carregarCapabilities(pool);
      const { whereSql, values } = buildWhere(usuarioId, filters, capabilities);
      const fields = selectFields(capabilities);

      if (paginacao.usarPaginacao) {
        const [rows] = await pool.query(
          `SELECT ${fields}
             FROM notificacoes
            WHERE ${whereSql}
            ORDER BY data_envio DESC, id DESC
            LIMIT ? OFFSET ?`,
          [...values, paginacao.limite, paginacao.offset]
        );
        return rows;
      }

      const [rows] = await pool.query(
        `SELECT ${fields}
           FROM notificacoes
          WHERE ${whereSql}
          ORDER BY data_envio DESC, id DESC`,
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
      const capabilities = await carregarCapabilities(pool);
      const { whereSql, values } = buildWhere(usuarioId, { ...filters, status: "unread" }, capabilities);
      const [rows] = await pool.query(`SELECT COUNT(*) AS total FROM notificacoes WHERE ${whereSql}`, values);
      return Number(rows[0]?.total || 0);
    },

    async buscarPorId(usuarioId, id) {
      const capabilities = await carregarCapabilities(pool);
      const fields = selectFields(capabilities);
      const [rows] = await pool.query(
        `SELECT ${fields}
           FROM notificacoes
          WHERE id = ? AND usuario_id = ?
          LIMIT 1`,
        [id, usuarioId]
      );
      return rows[0] || null;
    },

    async marcarComoLida(usuarioId, id) {
      const [result] = await pool.query(
        "UPDATE notificacoes SET lida = TRUE WHERE id = ? AND usuario_id = ?",
        [id, usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async marcarTodasComoLidas(usuarioId) {
      const [result] = await pool.query(
        "UPDATE notificacoes SET lida = TRUE WHERE usuario_id = ? AND lida = FALSE",
        [usuarioId]
      );
      return Number(result.affectedRows || 0);
    },

    async limparLidas(usuarioId) {
      const [result] = await pool.query("DELETE FROM notificacoes WHERE usuario_id = ? AND lida = TRUE", [usuarioId]);
      return Number(result.affectedRows || 0);
    },

    async limparLidasAntigas(retentionDays = 30) {
      const days = Math.max(1, toInt(retentionDays, 30));
      const [result] = await pool.query(
        `DELETE FROM notificacoes
          WHERE lida = TRUE
            AND data_envio < DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [days]
      );
      return Number(result.affectedRows || 0);
    },

    async usuarioAceitaCategoria(usuarioId, categoria) {
      const categoriaNormalizada = String(categoria || "").trim().toLowerCase();
      if (!categoriaNormalizada) return true;

      const [rows] = await pool.query(
        `SELECT categorias_json
           FROM conta_preferencias_notificacao
          WHERE usuario_id = ?
          LIMIT 1`,
        [usuarioId]
      );

      const categoriasJson = rows?.[0]?.categorias_json;
      if (!categoriasJson) return true;

      let categorias = {};
      try {
        categorias = typeof categoriasJson === "string" ? JSON.parse(categoriasJson) : categoriasJson;
      } catch {
        return true;
      }

      if (!Object.prototype.hasOwnProperty.call(categorias, categoriaNormalizada)) {
        return true;
      }

      return toBoolean(categorias[categoriaNormalizada], true);
    },

    async buscarPorChaveDedupe(usuarioId, chaveDedupe) {
      const capabilities = await carregarCapabilities(pool);
      if (!capabilities.chaveDedupe) return null;

      const dedupe = String(chaveDedupe || "").trim();
      if (!dedupe) return null;

      const fields = selectFields(capabilities);
      const [rows] = await pool.query(
        `SELECT ${fields}
           FROM notificacoes
          WHERE usuario_id = ? AND chave_dedupe = ?
          ORDER BY id DESC
          LIMIT 1`,
        [usuarioId, dedupe]
      );
      return rows[0] || null;
    },

    async criar(usuarioId, payload = {}) {
      const capabilities = await carregarCapabilities(pool);
      const titulo = String(payload.titulo || "").trim();
      const mensagem = String(payload.mensagem || "").trim();
      const tipo = String(payload.tipo || "sistema").trim().toLowerCase() || "sistema";
      const categoria = String(payload.categoria || "produto").trim().toLowerCase() || "produto";
      const origemModulo = String(payload.origem_modulo || "").trim() || null;
      const origemId = toInt(payload.origem_id, 0) || null;
      const chaveDedupe = String(payload.chave_dedupe || "").trim() || null;

      if (!titulo || !mensagem) return null;

      const columns = ["usuario_id", "titulo", "mensagem", "tipo"];
      const values = [usuarioId, titulo, mensagem, tipo];

      if (capabilities.categoria) {
        columns.push("categoria");
        values.push(categoria);
      }

      if (capabilities.origemModulo) {
        columns.push("origem_modulo");
        values.push(origemModulo);
      }

      if (capabilities.origemId) {
        columns.push("origem_id");
        values.push(origemId);
      }

      const dedupeAtivo = capabilities.chaveDedupe && Boolean(chaveDedupe);
      if (capabilities.chaveDedupe) {
        columns.push("chave_dedupe");
        values.push(chaveDedupe);
      }

      const placeholders = columns.map(() => "?").join(", ");
      const upsert = dedupeAtivo
        ? " ON DUPLICATE KEY UPDATE usuario_id = usuario_id"
        : "";
      const [result] = await pool.query(
        `INSERT INTO notificacoes (${columns.join(", ")})
         VALUES (${placeholders})${upsert}`,
        values
      );

      const insertedId = Number(result.insertId || 0);

      if (insertedId > 0) {
        return this.buscarPorId(usuarioId, insertedId);
      }

      if (dedupeAtivo) {
        return this.buscarPorChaveDedupe(usuarioId, chaveDedupe);
      }

      return null;
    },
  };
}

