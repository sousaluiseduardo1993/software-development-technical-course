const QUOTA_PADRAO = JSON.stringify({ habitos: 50, refeicoes: 200, treinos: 60, agenda: 100 });
const USO_PADRAO = JSON.stringify({ habitos: 0, refeicoes: 0, treinos: 0, agenda: 0 });

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function construirWhereUsuarios(filtros = {}) {
  const where = [];
  const values = [];

  if (filtros.termo) {
    where.push("(LOWER(u.nome) LIKE ? OR LOWER(u.email) LIKE ? OR CAST(u.id AS CHAR) LIKE ?)");
    const like = `%${String(filtros.termo).toLowerCase()}%`;
    values.push(like, like, like);
  }

  if (filtros.papel) {
    where.push("u.role = ?");
    values.push(filtros.papel);
  }

  if (filtros.status_plano) {
    where.push("cp.status = ?");
    values.push(filtros.status_plano);
  }

  if (filtros.status_conta) {
    where.push("u.status_conta = ?");
    values.push(filtros.status_conta);
  } else if (!filtros.incluir_excluidos) {
    where.push("u.status_conta <> 'soft_deleted'");
  }

  return {
    whereSql: where.length ? `WHERE ${where.join(" AND ")}` : "",
    values,
  };
}

function construirWhereAuditoria(filtros = {}) {
  const where = [];
  const values = [];

  if (filtros.acao) {
    where.push("LOWER(aa.acao) LIKE ?");
    values.push(`%${String(filtros.acao).toLowerCase()}%`);
  }

  if (filtros.status) {
    where.push("aa.status = ?");
    values.push(filtros.status);
  }

  if (filtros.admin_id) {
    where.push("aa.admin_usuario_id = ?");
    values.push(filtros.admin_id);
  }

  if (filtros.alvo_id) {
    where.push("aa.alvo_usuario_id = ?");
    values.push(filtros.alvo_id);
  }

  if (filtros.de) {
    where.push("aa.criado_em >= ?");
    values.push(`${filtros.de} 00:00:00`);
  }

  if (filtros.ate) {
    where.push("aa.criado_em <= ?");
    values.push(`${filtros.ate} 23:59:59`);
  }

  return {
    whereSql: where.length ? `WHERE ${where.join(" AND ")}` : "",
    values,
  };
}

async function contarEscopoManutencao(executor, usuarioId, escopo = {}) {
  const { acao, modulo, de, ate } = escopo;
  if (acao === "notificacoes_marcar_lidas") {
    const [rows] = await executor.query(
      "SELECT COUNT(*) AS total FROM notificacoes WHERE usuario_id = ? AND lida = FALSE",
      [usuarioId]
    );
    return { total: toNumber(rows[0]?.total), detalhes: { notificacoes: toNumber(rows[0]?.total) } };
  }
  if (acao === "notificacoes_excluir_lidas") {
    const dateSql = ate ? " AND DATE(data_envio) <= ?" : "";
    const [rows] = await executor.query(
      `SELECT COUNT(*) AS total FROM notificacoes WHERE usuario_id = ? AND lida = TRUE${dateSql}`,
      ate ? [usuarioId, ate] : [usuarioId]
    );
    return { total: toNumber(rows[0]?.total), detalhes: { notificacoes: toNumber(rows[0]?.total) } };
  }
  if (acao === "sessoes_excluir_revogadas") {
    const [rows] = await executor.query(
      "SELECT COUNT(*) AS total FROM sessoes_usuario WHERE usuario_id = ? AND revogada_em IS NOT NULL AND DATE(revogada_em) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(rows[0]?.total), detalhes: { sessoes: toNumber(rows[0]?.total) } };
  }
  if (acao === "logins_excluir") {
    const [rows] = await executor.query(
      "SELECT COUNT(*) AS total FROM auditoria_login WHERE usuario_id = ? AND DATE(data_login) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(rows[0]?.total), detalhes: { logins: toNumber(rows[0]?.total) } };
  }
  if (acao === "habitos_desativar" || acao === "habitos_excluir_inativos") {
    const ativo = acao === "habitos_desativar" ? 1 : 0;
    const [rows] = await executor.query(
      "SELECT COUNT(*) AS total FROM habitos WHERE usuario_id = ? AND ativo = ? AND DATE(criado_em) <= ?",
      [usuarioId, ativo, ate]
    );
    return { total: toNumber(rows[0]?.total), detalhes: { habitos: toNumber(rows[0]?.total) } };
  }
  if (acao === "dados_excluir_periodo" && modulo === "hidratacao") {
    const [[dias], [logs]] = await Promise.all([
      executor.query(
        "SELECT COUNT(*) AS total FROM hidratacao_diaria WHERE usuario_id = ? AND data BETWEEN ? AND ?",
        [usuarioId, de, ate]
      ),
      executor.query(
        "SELECT COUNT(*) AS total FROM hidratacao_logs WHERE usuario_id = ? AND DATE(data_hora) BETWEEN ? AND ?",
        [usuarioId, de, ate]
      ),
    ]);
    const detalhes = { dias: toNumber(dias[0]?.total), logs: toNumber(logs[0]?.total) };
    return { total: detalhes.dias + detalhes.logs, detalhes };
  }

  const moduleMap = {
    treinos: { table: "treinos", field: "data_hora" },
    refeicoes: { table: "refeicoes", field: "data_hora" },
    agenda: { table: "agenda_eventos", field: "data_evento" },
  };
  const target = moduleMap[modulo];
  if (!target) return { total: 0, detalhes: {} };
  const [rows] = await executor.query(
    `SELECT COUNT(*) AS total FROM ${target.table} WHERE usuario_id = ? AND DATE(${target.field}) BETWEEN ? AND ?`,
    [usuarioId, de, ate]
  );
  return { total: toNumber(rows[0]?.total), detalhes: { [modulo]: toNumber(rows[0]?.total) } };
}

async function executarEscopoManutencao(executor, usuarioId, escopo = {}) {
  const { acao, modulo, de, ate } = escopo;
  if (acao === "notificacoes_marcar_lidas") {
    const [result] = await executor.query(
      "UPDATE notificacoes SET lida = TRUE WHERE usuario_id = ? AND lida = FALSE",
      [usuarioId]
    );
    return { total: toNumber(result.affectedRows), detalhes: { notificacoes: toNumber(result.affectedRows) } };
  }
  if (acao === "notificacoes_excluir_lidas") {
    const dateSql = ate ? " AND DATE(data_envio) <= ?" : "";
    const [result] = await executor.query(
      `DELETE FROM notificacoes WHERE usuario_id = ? AND lida = TRUE${dateSql}`,
      ate ? [usuarioId, ate] : [usuarioId]
    );
    return { total: toNumber(result.affectedRows), detalhes: { notificacoes: toNumber(result.affectedRows) } };
  }
  if (acao === "sessoes_excluir_revogadas") {
    const [result] = await executor.query(
      "DELETE FROM sessoes_usuario WHERE usuario_id = ? AND revogada_em IS NOT NULL AND DATE(revogada_em) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(result.affectedRows), detalhes: { sessoes: toNumber(result.affectedRows) } };
  }
  if (acao === "logins_excluir") {
    const [result] = await executor.query(
      "DELETE FROM auditoria_login WHERE usuario_id = ? AND DATE(data_login) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(result.affectedRows), detalhes: { logins: toNumber(result.affectedRows) } };
  }
  if (acao === "habitos_desativar") {
    const [result] = await executor.query(
      "UPDATE habitos SET ativo = FALSE WHERE usuario_id = ? AND ativo = TRUE AND DATE(criado_em) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(result.affectedRows), detalhes: { habitos: toNumber(result.affectedRows) } };
  }
  if (acao === "habitos_excluir_inativos") {
    const [result] = await executor.query(
      "DELETE FROM habitos WHERE usuario_id = ? AND ativo = FALSE AND DATE(criado_em) <= ?",
      [usuarioId, ate]
    );
    return { total: toNumber(result.affectedRows), detalhes: { habitos: toNumber(result.affectedRows) } };
  }
  if (acao === "dados_excluir_periodo" && modulo === "hidratacao") {
    const [logs] = await executor.query(
      "DELETE FROM hidratacao_logs WHERE usuario_id = ? AND DATE(data_hora) BETWEEN ? AND ?",
      [usuarioId, de, ate]
    );
    const [dias] = await executor.query(
      "DELETE FROM hidratacao_diaria WHERE usuario_id = ? AND data BETWEEN ? AND ?",
      [usuarioId, de, ate]
    );
    const detalhes = { dias: toNumber(dias.affectedRows), logs: toNumber(logs.affectedRows) };
    return { total: detalhes.dias + detalhes.logs, detalhes };
  }
  const moduleMap = {
    treinos: { table: "treinos", field: "data_hora" },
    refeicoes: { table: "refeicoes", field: "data_hora" },
    agenda: { table: "agenda_eventos", field: "data_evento" },
  };
  const target = moduleMap[modulo];
  if (!target) return { total: 0, detalhes: {} };
  const [result] = await executor.query(
    `DELETE FROM ${target.table} WHERE usuario_id = ? AND DATE(${target.field}) BETWEEN ? AND ?`,
    [usuarioId, de, ate]
  );
  return { total: toNumber(result.affectedRows), detalhes: { [modulo]: toNumber(result.affectedRows) } };
}

export function criarAdminRepositorio({ pool }) {
  return {
    async obterResumo() {
      const [
        [usuarios],
        [admins],
        [sessoes],
        [faturas],
        [planos],
        [muitasSessoes],
        [proximosPurge],
        [faturasPendentes],
        [auditoriaRecente],
      ] = await Promise.all([
        pool.query(
          `SELECT
             COUNT(*) AS total,
             COALESCE(SUM(CASE WHEN status_conta = 'blocked' THEN 1 ELSE 0 END), 0) AS total_bloqueados,
             COALESCE(SUM(CASE WHEN status_conta = 'soft_deleted' THEN 1 ELSE 0 END), 0) AS total_soft_deleted
           FROM usuarios`
        ),
        pool.query(
          "SELECT COUNT(*) AS total FROM usuarios WHERE role = 'admin' AND status_conta = 'active'"
        ),
        pool.query(
          `SELECT COUNT(*) AS total
             FROM sessoes_usuario su
             JOIN usuarios u ON u.id = su.usuario_id
            WHERE su.revogada_em IS NULL
              AND u.status_conta = 'active'`
        ),
        pool.query(
          `SELECT
             COUNT(*) AS total_faturas,
             COALESCE(SUM(CASE WHEN status = 'paid' THEN valor_centavos ELSE 0 END), 0) AS receita_paga_centavos,
             COALESCE(SUM(CASE WHEN status = 'pending' THEN valor_centavos ELSE 0 END), 0) AS receita_pendente_centavos
           FROM cobranca_faturas`
        ),
        pool.query(
          `SELECT nivel, COUNT(*) AS total
           FROM conta_planos
           GROUP BY nivel
           ORDER BY nivel ASC`
        ),
        pool.query(
          `SELECT u.id, u.nome, u.email, COUNT(*) AS total_sessoes_ativas
             FROM usuarios u
             JOIN sessoes_usuario su ON su.usuario_id = u.id AND su.revogada_em IS NULL
            WHERE u.status_conta = 'active'
            GROUP BY u.id, u.nome, u.email
           HAVING COUNT(*) >= 5
            ORDER BY total_sessoes_ativas DESC, u.id ASC
            LIMIT 5`
        ),
        pool.query(
          `SELECT id, nome, email, purge_agendado_em
             FROM usuarios
            WHERE status_conta = 'soft_deleted'
              AND purge_agendado_em BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 7 DAY)
            ORDER BY purge_agendado_em ASC
            LIMIT 10`
        ),
        pool.query(
          `SELECT cf.id, cf.usuario_id, u.nome, u.email,
                  DATE_FORMAT(cf.data_fatura, '%Y-%m-%d') AS data_fatura,
                  cf.valor_centavos, cf.moeda
             FROM cobranca_faturas cf
             JOIN usuarios u ON u.id = cf.usuario_id
            WHERE cf.status = 'pending'
            ORDER BY cf.data_fatura ASC, cf.id ASC
            LIMIT 10`
        ),
        pool.query(
          `SELECT aa.id, aa.acao, aa.status, aa.ip, aa.user_agent, aa.criado_em, aa.detalhes_json,
                  admin.id AS admin_id, admin.nome AS admin_nome, admin.email AS admin_email,
                  alvo.id AS alvo_id, alvo.nome AS alvo_nome, alvo.email AS alvo_email
             FROM auditoria_admin aa
             LEFT JOIN usuarios admin ON admin.id = aa.admin_usuario_id
             LEFT JOIN usuarios alvo ON alvo.id = aa.alvo_usuario_id
            ORDER BY aa.criado_em DESC, aa.id DESC
            LIMIT 10`
        ),
      ]);

      return {
        total_usuarios: toNumber(usuarios[0]?.total),
        total_bloqueados: toNumber(usuarios[0]?.total_bloqueados),
        total_soft_deleted: toNumber(usuarios[0]?.total_soft_deleted),
        total_admins: toNumber(admins[0]?.total),
        total_sessoes_ativas: toNumber(sessoes[0]?.total),
        total_faturas: toNumber(faturas[0]?.total_faturas),
        receita_paga_centavos: toNumber(faturas[0]?.receita_paga_centavos),
        receita_pendente_centavos: toNumber(faturas[0]?.receita_pendente_centavos),
        distribuicao_planos: (planos || []).map((row) => ({
          nivel: String(row.nivel || "free"),
          total: toNumber(row.total),
        })),
        usuarios_muitas_sessoes: muitasSessoes || [],
        soft_deleted_proximos_purge: proximosPurge || [],
        faturas_pendentes: faturasPendentes || [],
        auditoria_recente: auditoriaRecente || [],
      };
    },

    async listarUsuarios(filtros, paginacao) {
      const { whereSql, values } = construirWhereUsuarios(filtros);

      const countSql = `SELECT COUNT(*) AS total
                        FROM usuarios u
                        LEFT JOIN conta_planos cp ON cp.usuario_id = u.id
                        ${whereSql}`;

      const listBaseSql = `SELECT
                             u.id,
                             u.nome,
                             u.email,
                             u.role,
                             u.status_conta,
                             u.status_conta_motivo,
                             u.bloqueada_em,
                             u.soft_deleted_em,
                             u.purge_agendado_em,
                             u.criado_em,
                             cp.nivel AS plano_nivel,
                             cp.status AS plano_status,
                             cp.ciclo AS plano_ciclo,
                             (
                               SELECT COUNT(*)
                               FROM sessoes_usuario s
                               WHERE s.usuario_id = u.id AND s.revogada_em IS NULL
                             ) AS sessoes_ativas,
                             (
                               SELECT COALESCE(SUM(cf.valor_centavos), 0)
                               FROM cobranca_faturas cf
                               WHERE cf.usuario_id = u.id AND cf.status = 'paid'
                             ) AS total_pago_centavos
                           FROM usuarios u
                           LEFT JOIN conta_planos cp ON cp.usuario_id = u.id
                           ${whereSql}
                           ORDER BY u.criado_em DESC, u.id DESC`;

      const [countRows] = await pool.query(countSql, values);
      const total = toNumber(countRows[0]?.total);

      if (paginacao?.usarPaginacao) {
        const [rowsPaginado] = await pool.query(`${listBaseSql} LIMIT ? OFFSET ?`, [
          ...values,
          paginacao.limite,
          paginacao.offset,
        ]);
        return {
          total,
          rows: rowsPaginado || [],
        };
      }

      const [rows] = await pool.query(listBaseSql, values);
      return {
        total,
        rows: rows || [],
      };
    },

    async buscarUsuarioPorId(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id,
                nome,
                email,
                role,
                status_conta,
                status_conta_motivo,
                bloqueada_em,
                soft_deleted_em,
                purge_agendado_em,
                restaurada_em,
                email_pendente,
                telefone,
                idioma,
                fuso_horario,
                criado_em
         FROM usuarios
         WHERE id = ?
         LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarUsuarioCredenciaisPorId(usuarioId) {
      const [rows] = await pool.query(
        `SELECT id, nome, email, role, status_conta, senha_hash
         FROM usuarios
         WHERE id = ?
         LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async buscarUsuarioPorEmail(email) {
      const [rows] = await pool.query(
        `SELECT id, nome, email, role, status_conta
         FROM usuarios
         WHERE email = ?
         LIMIT 1`,
        [email]
      );
      return rows[0] || null;
    },

    async contarAdminsAtivos(excluirUsuarioId = null) {
      if (excluirUsuarioId != null) {
        const [rows] = await pool.query(
          "SELECT COUNT(*) AS total FROM usuarios WHERE role = 'admin' AND status_conta = 'active' AND id <> ?",
          [excluirUsuarioId]
        );
        return toNumber(rows[0]?.total);
      }

      const [rows] = await pool.query(
        "SELECT COUNT(*) AS total FROM usuarios WHERE role = 'admin' AND status_conta = 'active'"
      );
      return toNumber(rows[0]?.total);
    },

    async atualizarPapelUsuario(usuarioId, papel) {
      const [result] = await pool.query(
        `UPDATE usuarios
         SET role = ?, token_versao = token_versao + 1
         WHERE id = ?`,
        [papel, usuarioId]
      );
      return toNumber(result.affectedRows);
    },

    async atualizarPapelUsuarioProtegido(adminUsuarioId, usuarioId, papel) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [targets] = await connection.query(
          "SELECT id, role, status_conta FROM usuarios WHERE id = ? FOR UPDATE",
          [usuarioId]
        );
        const target = targets[0];
        if (!target) {
          await connection.rollback();
          return { codigo: "NAO_ENCONTRADO", afetados: 0 };
        }
        if (Number(adminUsuarioId) === Number(usuarioId) && target.role === "admin" && papel === "user") {
          await connection.rollback();
          return { codigo: "AUTO_ALTERACAO", afetados: 0 };
        }
        if (target.role === "admin" && target.status_conta === "active" && papel === "user") {
          const [admins] = await connection.query(
            "SELECT id FROM usuarios WHERE role = 'admin' AND status_conta = 'active' FOR UPDATE"
          );
          if (admins.length <= 1) {
            await connection.rollback();
            return { codigo: "ULTIMO_ADMIN", afetados: 0 };
          }
        }
        const [result] = await connection.query(
          "UPDATE usuarios SET role = ?, token_versao = token_versao + 1 WHERE id = ?",
          [papel, usuarioId]
        );
        await connection.commit();
        return { codigo: "OK", afetados: toNumber(result.affectedRows) };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async atualizarStatusContaUsuario(usuarioId, payload = {}) {
      const [result] = await pool.query(
        `UPDATE usuarios
         SET status_conta = ?,
             status_conta_motivo = ?,
             bloqueada_em = ?,
             soft_deleted_em = ?,
             purge_agendado_em = ?,
             restaurada_em = ?,
             token_versao = token_versao + 1
         WHERE id = ?`,
        [
          payload.status_conta,
          payload.status_conta_motivo || null,
          payload.bloqueada_em || null,
          payload.soft_deleted_em || null,
          payload.purge_agendado_em || null,
          payload.restaurada_em || null,
          usuarioId,
        ]
      );
      return toNumber(result.affectedRows);
    },

    async atualizarStatusContaUsuarioProtegido(adminUsuarioId, usuarioId, payload = {}) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [targets] = await connection.query(
          "SELECT id, role, status_conta FROM usuarios WHERE id = ? FOR UPDATE",
          [usuarioId]
        );
        const target = targets[0];
        if (!target) {
          await connection.rollback();
          return { codigo: "NAO_ENCONTRADO", afetados: 0 };
        }
        if (payload.status_conta === "blocked" && Number(adminUsuarioId) === Number(usuarioId)) {
          await connection.rollback();
          return { codigo: "AUTO_ALTERACAO", afetados: 0 };
        }
        if (payload.status_conta === "blocked" && target.role === "admin" && target.status_conta === "active") {
          const [admins] = await connection.query(
            "SELECT id FROM usuarios WHERE role = 'admin' AND status_conta = 'active' FOR UPDATE"
          );
          if (admins.length <= 1) {
            await connection.rollback();
            return { codigo: "ULTIMO_ADMIN", afetados: 0 };
          }
        }
        const [result] = await connection.query(
          `UPDATE usuarios
              SET status_conta = ?, status_conta_motivo = ?, bloqueada_em = ?,
                  soft_deleted_em = ?, purge_agendado_em = ?, restaurada_em = ?,
                  token_versao = token_versao + 1
            WHERE id = ?`,
          [payload.status_conta, payload.status_conta_motivo || null, payload.bloqueada_em || null,
            payload.soft_deleted_em || null, payload.purge_agendado_em || null,
            payload.restaurada_em || null, usuarioId]
        );
        if (payload.status_conta === "blocked") {
          await connection.query(
            "UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'admin_bloqueio_manual' WHERE usuario_id = ? AND revogada_em IS NULL",
            [usuarioId]
          );
        }
        await connection.commit();
        return { codigo: "OK", afetados: toNumber(result.affectedRows) };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async softDeleteUsuarioProtegido(adminUsuarioId, usuarioId, payload = {}) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const [targets] = await connection.query(
          "SELECT id, role, status_conta FROM usuarios WHERE id = ? FOR UPDATE",
          [usuarioId]
        );
        const target = targets[0];
        if (!target) {
          await connection.rollback();
          return { codigo: "NAO_ENCONTRADO", afetados: 0 };
        }
        if (Number(adminUsuarioId) === Number(usuarioId)) {
          await connection.rollback();
          return { codigo: "AUTO_ALTERACAO", afetados: 0 };
        }
        if (target.role === "admin" && target.status_conta === "active") {
          const [admins] = await connection.query(
            "SELECT id FROM usuarios WHERE role = 'admin' AND status_conta = 'active' FOR UPDATE"
          );
          if (admins.length <= 1) {
            await connection.rollback();
            return { codigo: "ULTIMO_ADMIN", afetados: 0 };
          }
        }
        const [result] = await connection.query(
          `UPDATE usuarios SET status_conta = 'soft_deleted', status_conta_motivo = ?,
                  bloqueada_em = NULL, soft_deleted_em = ?, purge_agendado_em = ?,
                  restaurada_em = NULL, token_versao = token_versao + 1
            WHERE id = ?`,
          [payload.motivo, payload.soft_deleted_em, payload.purge_agendado_em, usuarioId]
        );
        await connection.query(
          "UPDATE sessoes_usuario SET revogada_em = NOW(), motivo_revogacao = 'admin_soft_delete' WHERE usuario_id = ? AND revogada_em IS NULL",
          [usuarioId]
        );
        await connection.commit();
        return { codigo: "OK", afetados: toNumber(result.affectedRows) };
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async revogarSessoesUsuario(usuarioId, motivo = "admin_forcado", options = {}) {
      const [result] = await pool.query(
        `UPDATE sessoes_usuario
         SET revogada_em = NOW(), motivo_revogacao = ?
         WHERE usuario_id = ? AND revogada_em IS NULL`,
        [motivo, usuarioId]
      );

      if (options.incrementarTokenVersao !== false) {
        await pool.query(
          `UPDATE usuarios
           SET token_versao = token_versao + 1
           WHERE id = ?`,
          [usuarioId]
        );
      }

      return toNumber(result.affectedRows);
    },

    async restaurarContaUsuario(usuarioId, payload = {}) {
      const [result] = await pool.query(
        `UPDATE usuarios
         SET status_conta = 'active',
             status_conta_motivo = ?,
             bloqueada_em = NULL,
             soft_deleted_em = NULL,
             purge_agendado_em = NULL,
             restaurada_em = NOW(),
             token_versao = token_versao + 1
         WHERE id = ?`,
        [payload.motivo || null, usuarioId]
      );
      return toNumber(result.affectedRows);
    },

    async buscarDetalhesContaUsuario(usuarioId) {
      const [[planos], [billing], [faturas], [sessoes], [auditoria]] = await Promise.all([
        pool.query(
          `SELECT nivel, ciclo, status, fim_teste, quota_json, uso_json
           FROM conta_planos
           WHERE usuario_id = ?
           LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT metodo_pagamento_mascara
           FROM cobranca_perfis
           WHERE usuario_id = ?
           LIMIT 1`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id,
                  usuario_id,
                  DATE_FORMAT(data_fatura, '%Y-%m-%d') AS data_fatura,
                  valor_centavos,
                  moeda,
                  status,
                  descricao
           FROM cobranca_faturas
           WHERE usuario_id = ?
           ORDER BY data_fatura DESC, id DESC
           LIMIT 50`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, jti, dispositivo, navegador, ip, user_agent, ultimo_acesso, revogada_em, motivo_revogacao
           FROM sessoes_usuario
           WHERE usuario_id = ?
           ORDER BY ultimo_acesso DESC
           LIMIT 50`,
          [usuarioId]
        ),
        pool.query(
          `SELECT id, dispositivo, navegador, ip, localizacao, status, data_login
           FROM auditoria_login
           WHERE usuario_id = ?
           ORDER BY data_login DESC
           LIMIT 30`,
          [usuarioId]
        ),
      ]);

      return {
        plano: planos[0] || null,
        cobrancaPerfil: billing[0] || null,
        faturas: faturas || [],
        sessoes: sessoes || [],
        auditoria: auditoria || [],
      };
    },

    async obterDiagnosticoUsuario(usuarioId) {
      const [
        [notificacoes], [sessoes], [logins], [faturas], [habitos],
        [treinos], [refeicoes], [agenda], [hidratacaoDias], [hidratacaoLogs], [auditoria], [plano],
      ] = await Promise.all([
        pool.query(
          `SELECT COUNT(*) AS total,
                  COALESCE(SUM(CASE WHEN lida = TRUE THEN 1 ELSE 0 END), 0) AS lidas,
                  COALESCE(SUM(CASE WHEN lida = FALSE THEN 1 ELSE 0 END), 0) AS nao_lidas
             FROM notificacoes WHERE usuario_id = ?`, [usuarioId]
        ),
        pool.query(
          `SELECT COALESCE(SUM(CASE WHEN revogada_em IS NULL THEN 1 ELSE 0 END), 0) AS ativas,
                  COALESCE(SUM(CASE WHEN revogada_em IS NOT NULL THEN 1 ELSE 0 END), 0) AS revogadas
             FROM sessoes_usuario WHERE usuario_id = ?`, [usuarioId]
        ),
        pool.query("SELECT COUNT(*) AS total FROM auditoria_login WHERE usuario_id = ?", [usuarioId]),
        pool.query("SELECT status, COUNT(*) AS total FROM cobranca_faturas WHERE usuario_id = ? GROUP BY status", [usuarioId]),
        pool.query(
          `SELECT COALESCE(SUM(CASE WHEN ativo = TRUE THEN 1 ELSE 0 END), 0) AS ativos,
                  COALESCE(SUM(CASE WHEN ativo = FALSE THEN 1 ELSE 0 END), 0) AS inativos
             FROM habitos WHERE usuario_id = ?`, [usuarioId]
        ),
        pool.query("SELECT COUNT(*) AS total FROM treinos WHERE usuario_id = ?", [usuarioId]),
        pool.query("SELECT COUNT(*) AS total FROM refeicoes WHERE usuario_id = ?", [usuarioId]),
        pool.query(
          `SELECT COALESCE(SUM(CASE WHEN data_evento >= CURDATE() THEN 1 ELSE 0 END), 0) AS futuros,
                  COALESCE(SUM(CASE WHEN data_evento < CURDATE() THEN 1 ELSE 0 END), 0) AS passados
             FROM agenda_eventos WHERE usuario_id = ?`, [usuarioId]
        ),
        pool.query("SELECT COUNT(*) AS total FROM hidratacao_diaria WHERE usuario_id = ?", [usuarioId]),
        pool.query("SELECT COUNT(*) AS total FROM hidratacao_logs WHERE usuario_id = ?", [usuarioId]),
        pool.query(
          `SELECT aa.id, aa.acao, aa.status, aa.ip, aa.user_agent, aa.criado_em, aa.detalhes_json,
                  admin.id AS admin_id, admin.nome AS admin_nome, admin.email AS admin_email,
                  alvo.id AS alvo_id, alvo.nome AS alvo_nome, alvo.email AS alvo_email
             FROM auditoria_admin aa
             LEFT JOIN usuarios admin ON admin.id = aa.admin_usuario_id
             LEFT JOIN usuarios alvo ON alvo.id = aa.alvo_usuario_id
            WHERE aa.alvo_usuario_id = ?
            ORDER BY aa.criado_em DESC, aa.id DESC LIMIT 10`, [usuarioId]
        ),
        pool.query("SELECT quota_json, uso_json FROM conta_planos WHERE usuario_id = ? LIMIT 1", [usuarioId]),
      ]);
      return {
        notificacoes: notificacoes[0] || {},
        sessoes: sessoes[0] || {},
        logins: logins[0] || {},
        faturas: faturas || [],
        habitos: habitos[0] || {},
        treinos: treinos[0] || {},
        refeicoes: refeicoes[0] || {},
        agenda: agenda[0] || {},
        hidratacaoDias: hidratacaoDias[0] || {},
        hidratacaoLogs: hidratacaoLogs[0] || {},
        auditoria: auditoria || [],
        plano: plano[0] || null,
      };
    },

    async contarManutencaoUsuario(usuarioId, escopo) {
      return contarEscopoManutencao(pool, usuarioId, escopo);
    },

    async executarManutencaoUsuario(usuarioId, escopo) {
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        const resultado = await executarEscopoManutencao(connection, usuarioId, escopo);
        await connection.commit();
        return resultado;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    },

    async garantirPlanoUsuario(usuarioId, payload = {}) {
      await pool.query(
        `INSERT INTO conta_planos (usuario_id, nivel, ciclo, status, fim_teste, quota_json, uso_json)
         VALUES (?, ?, ?, ?, NULL, CAST(? AS JSON), CAST(? AS JSON))
         ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
        [
          usuarioId,
          payload.nivel || "free",
          payload.ciclo || "monthly",
          payload.status || "active",
          QUOTA_PADRAO,
          USO_PADRAO,
        ]
      );
    },

    async buscarPlanoUsuario(usuarioId) {
      const [rows] = await pool.query(
        `SELECT usuario_id, nivel, ciclo, status, fim_teste
         FROM conta_planos
         WHERE usuario_id = ?
         LIMIT 1`,
        [usuarioId]
      );
      return rows[0] || null;
    },

    async atualizarPlanoUsuario(usuarioId, payload = {}) {
      const [result] = await pool.query(
        `UPDATE conta_planos
         SET nivel = ?,
             ciclo = ?,
             status = ?,
             fim_teste = NULL
         WHERE usuario_id = ?`,
        [payload.nivel, payload.ciclo, payload.status, usuarioId]
      );
      return toNumber(result.affectedRows);
    },

    async buscarFaturaPorIdGlobal(faturaId) {
      const [rows] = await pool.query(
        `SELECT id,
                usuario_id,
                DATE_FORMAT(data_fatura, '%Y-%m-%d') AS data_fatura,
                valor_centavos,
                moeda,
                status,
                descricao
         FROM cobranca_faturas
         WHERE id = ?
         LIMIT 1`,
        [faturaId]
      );
      return rows[0] || null;
    },

    async atualizarStatusFatura(faturaId, status) {
      const [result] = await pool.query(
        `UPDATE cobranca_faturas
         SET status = ?
         WHERE id = ?`,
        [status, faturaId]
      );
      return toNumber(result.affectedRows);
    },

    async registrarAuditoriaAdmin(payload = {}) {
      const detalhesJson = JSON.stringify(payload.detalhes || {});
      await pool.query(
        `INSERT INTO auditoria_admin
          (admin_usuario_id, alvo_usuario_id, acao, status, ip, user_agent, detalhes_json)
         VALUES (?, ?, ?, ?, ?, ?, CAST(? AS JSON))`,
        [
          payload.admin_usuario_id,
          payload.alvo_usuario_id || null,
          payload.acao,
          payload.status || "SUCESSO",
          payload.ip || null,
          payload.user_agent || null,
          detalhesJson,
        ]
      );
    },

    async listarAuditoria(paginacao, filtros = {}) {
      const { whereSql, values } = construirWhereAuditoria(filtros);
      const countSql = `SELECT COUNT(*) AS total FROM auditoria_admin aa ${whereSql}`;
      const baseSql = `SELECT
                         aa.id,
                         aa.acao,
                         aa.status,
                         aa.ip,
                         aa.user_agent,
                         aa.criado_em,
                         aa.detalhes_json,
                         admin.id AS admin_id,
                         admin.nome AS admin_nome,
                         admin.email AS admin_email,
                         alvo.id AS alvo_id,
                         alvo.nome AS alvo_nome,
                         alvo.email AS alvo_email
                       FROM auditoria_admin aa
                       LEFT JOIN usuarios admin ON admin.id = aa.admin_usuario_id
                       LEFT JOIN usuarios alvo ON alvo.id = aa.alvo_usuario_id
                       ${whereSql}
                       ORDER BY aa.criado_em DESC, aa.id DESC`;

      const [countRows] = await pool.query(countSql, values);
      const total = toNumber(countRows[0]?.total);

      if (paginacao?.usarPaginacao) {
        const [rowsPaginado] = await pool.query(`${baseSql} LIMIT ? OFFSET ?`, [
          ...values,
          paginacao.limite,
          paginacao.offset,
        ]);
        return {
          total,
          rows: rowsPaginado || [],
        };
      }

      const [rows] = await pool.query(baseSql, values);
      return {
        total,
        rows: rows || [],
      };
    },

    async criarTokenStepUp(payload = {}) {
      await pool.query(
        `UPDATE admin_step_up_tokens
         SET revogado_em = NOW()
         WHERE admin_usuario_id = ?
           AND admin_jti = ?
           AND revogado_em IS NULL`,
        [payload.admin_usuario_id, payload.admin_jti]
      );

      await pool.query(
        `INSERT INTO admin_step_up_tokens
          (admin_usuario_id, admin_jti, token_hash, expira_em)
         VALUES (?, ?, ?, ?)`,
        [payload.admin_usuario_id, payload.admin_jti, payload.token_hash, payload.expira_em]
      );
    },

    async buscarTokenStepUp(tokenHash) {
      const [rows] = await pool.query(
        `SELECT id, admin_usuario_id, admin_jti, token_hash, expira_em, revogado_em, criado_em
         FROM admin_step_up_tokens
         WHERE token_hash = ?
         LIMIT 1`,
        [tokenHash]
      );
      return rows[0] || null;
    },

    async revogarTokenStepUp(tokenHash) {
      const [result] = await pool.query(
        `UPDATE admin_step_up_tokens
         SET revogado_em = NOW()
         WHERE token_hash = ?
           AND revogado_em IS NULL`,
        [tokenHash]
      );
      return toNumber(result.affectedRows);
    },

    async limparTokensStepUpExpirados() {
      const [result] = await pool.query(
        `DELETE FROM admin_step_up_tokens
         WHERE expira_em < DATE_SUB(NOW(), INTERVAL ? DAY)`,
        [1]
      );
      return toNumber(result.affectedRows);
    },

    async purgarUsuariosSoftDeleted() {
      const [result] = await pool.query(
        `DELETE FROM usuarios
         WHERE status_conta = 'soft_deleted'
           AND purge_agendado_em IS NOT NULL
           AND purge_agendado_em <= NOW()`
      );
      return toNumber(result.affectedRows);
    },
  };
}
