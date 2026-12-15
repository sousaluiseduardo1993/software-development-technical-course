function normalizarRetentionDays(value) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) return 30;
  return parsed;
}

export function criarJobNotificacoes({ pool, logger, retentionDays = 30 }) {
  const diasRetencao = normalizarRetentionDays(retentionDays);

  return {
    async executar() {
      const lockName = "mundo_fitness_notification_job_lock";
      let conn = null;
      let lockAtivo = false;

      try {
        conn = await pool.getConnection();
        const [lockRows] = await conn.query("SELECT GET_LOCK(?, 0) AS locked", [lockName]);
        const lockValue = lockRows?.[0]?.locked;
        lockAtivo = lockValue === 1 || lockValue === true || lockValue === "1";

        if (!lockAtivo) return { bloqueado: true, criadas: 0, removidas_lidas_antigas: 0 };

        const [cleanupResult] = await conn.query(
          `DELETE FROM notificacoes
            WHERE lida = TRUE
              AND data_envio < DATE_SUB(NOW(), INTERVAL ? DAY)`,
          [diasRetencao]
        );
        const removidasLidasAntigas = Number(cleanupResult?.affectedRows || 0);

        const agora = new Date();
        const pendentes = [];

        const [eventos] = await conn.query(
          `SELECT id, usuario_id, titulo, descricao,
                  DATE_FORMAT(data_evento, '%Y-%m-%d') AS data_evento,
                  DATE_FORMAT(hora_evento, '%H:%i') AS hora_evento
             FROM agenda_eventos
            WHERE data_evento = CURRENT_DATE`
        );

        for (const e of eventos) {
          const inicio = new Date(`${e.data_evento}T${e.hora_evento}:00`);
          const diff = (inicio - agora) / (1000 * 60);
          if (diff >= 0 && diff <= 10) {
            const chave = `job:agenda:${e.usuario_id}:${e.id}:${e.data_evento}:${e.hora_evento}`;
            pendentes.push({
              usuario_id: e.usuario_id,
              categoria: "agenda",
              tipo: "agenda.lembrete",
              titulo: `Evento proximo: ${e.titulo}`,
              mensagem: `O evento "${e.descricao || e.titulo}" comeca as ${e.hora_evento}.`,
              origem_modulo: "agenda",
              origem_id: Number(e.id || 0) || null,
              chave_dedupe: chave,
            });
          }
        }

        const [habitos] = await conn.query(
          `SELECT id, usuario_id, titulo, DATE_FORMAT(horario, '%H:%i') AS horario
             FROM habitos
            WHERE ativo = TRUE AND horario IS NOT NULL`
        );

        const agoraStr = agora.toTimeString().slice(0, 5);
        const nowMin = Number(agoraStr.slice(0, 2)) * 60 + Number(agoraStr.slice(3, 5));

        for (const h of habitos) {
          const hm = String(h.horario || "").slice(0, 5);
          if (!hm) continue;
          const targetMin = Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
          const diff = targetMin - nowMin;
          if (diff >= 0 && diff <= 5) {
            const chave = `job:habitos:${h.usuario_id}:${h.id}:${hm}`;
            pendentes.push({
              usuario_id: h.usuario_id,
              categoria: "habitos",
              tipo: "habitos.lembrete",
              titulo: `Hora do habito: ${h.titulo}`,
              mensagem: `Nao se esqueca de: ${h.titulo}.`,
              origem_modulo: "habitos",
              origem_id: Number(h.id || 0) || null,
              chave_dedupe: chave,
            });
          }
        }

        if (!pendentes.length) {
          return { bloqueado: false, criadas: 0, removidas_lidas_antigas: removidasLidasAntigas };
        }

        const unicos = [];
        const seen = new Set();
        for (const n of pendentes) {
          const key = String(n.chave_dedupe || `${n.usuario_id}|${n.tipo}|${n.titulo}|${n.mensagem}`);
          if (seen.has(key)) continue;
          seen.add(key);
          unicos.push(n);
        }

        for (const n of unicos) {
          await conn.query(
            `INSERT INTO notificacoes
              (usuario_id, categoria, titulo, mensagem, tipo, origem_modulo, origem_id, chave_dedupe)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE usuario_id = usuario_id`,
            [n.usuario_id, n.categoria, n.titulo, n.mensagem, n.tipo, n.origem_modulo, n.origem_id, n.chave_dedupe]
          );
        }

        return {
          bloqueado: false,
          criadas: unicos.length,
          removidas_lidas_antigas: removidasLidasAntigas,
        };
      } catch (erro) {
        logger.error("Falha no job de notificacoes:", erro);
        throw erro;
      } finally {
        if (lockAtivo && conn) {
          try {
            await conn.query("SELECT RELEASE_LOCK(?)", [lockName]);
          } catch {
            // noop
          }
        }
        if (conn) conn.release();
      }
    },
  };
}
