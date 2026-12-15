function normalizarRetentionDays(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 30;
}

export function criarJobNotificacoes({ pool, logger, retentionDays = 30 }) {
  const diasRetencao = normalizarRetentionDays(retentionDays);

  return {
    async executar() {
      try {
        return await pool.transaction(async (connection) => {
          const [lockRows] = await connection.query(
            "SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked",
            ["sbe_notification_job_lock"]
          );
          if (!lockRows?.[0]?.locked) {
            return { bloqueado: true, criadas: 0, removidas_lidas_antigas: 0 };
          }

          const [cleanupResult] = await connection.query(
            "DELETE FROM notificacoes WHERE lida = TRUE AND data_envio < NOW() - ($1::integer * INTERVAL '1 day')",
            [diasRetencao]
          );
          const removidasLidasAntigas = Number(cleanupResult?.affectedRows || 0);
          const pendentes = [];

          const [eventos] = await connection.query(
            `SELECT a.id, a.usuario_id, a.titulo, a.descricao,
                    TO_CHAR(a.data_evento, 'YYYY-MM-DD') AS data_evento,
                    TO_CHAR(a.hora_evento, 'HH24:MI') AS hora_evento,
                    TO_CHAR(NOW() AT TIME ZONE u.fuso_horario, 'HH24:MI') AS hora_local
               FROM agenda_eventos a
               JOIN usuarios u ON u.id = a.usuario_id
          LEFT JOIN conta_preferencias_notificacao p ON p.usuario_id = a.usuario_id
              WHERE a.data_evento = (NOW() AT TIME ZONE u.fuso_horario)::date
                AND COALESCE((p.categorias_json ->> 'agenda')::boolean, TRUE)
                AND COALESCE((p.canais_json ->> 'push')::boolean, TRUE)
                AND COALESCE(p.frequencia, 'instant') = 'instant'`
          );
          for (const evento of eventos) {
            const targetMin = Number(evento.hora_evento.slice(0, 2)) * 60 + Number(evento.hora_evento.slice(3, 5));
            const nowMin = Number(evento.hora_local.slice(0, 2)) * 60 + Number(evento.hora_local.slice(3, 5));
            const diff = targetMin - nowMin;
            if (diff >= 0 && diff <= 10) {
              pendentes.push({
                usuario_id: evento.usuario_id,
                categoria: "agenda",
                tipo: "agenda.lembrete",
                titulo: `Evento proximo: ${evento.titulo}`,
                mensagem: `O evento "${evento.descricao || evento.titulo}" comeca as ${evento.hora_evento}.`,
                origem_modulo: "agenda",
                origem_id: Number(evento.id || 0) || null,
                chave_dedupe: `job:agenda:${evento.usuario_id}:${evento.id}:${evento.data_evento}:${evento.hora_evento}`,
              });
            }
          }

          const [habitos] = await connection.query(
            `SELECT h.id, h.usuario_id, h.titulo, TO_CHAR(h.horario, 'HH24:MI') AS horario,
                    TO_CHAR(NOW() AT TIME ZONE u.fuso_horario, 'HH24:MI') AS hora_local,
                    TO_CHAR((NOW() AT TIME ZONE u.fuso_horario)::date, 'YYYY-MM-DD') AS data_local
               FROM habitos h
               JOIN usuarios u ON u.id = h.usuario_id
          LEFT JOIN conta_preferencias_notificacao p ON p.usuario_id = h.usuario_id
              WHERE h.ativo = TRUE AND h.horario IS NOT NULL
                AND COALESCE((p.categorias_json ->> 'habitos')::boolean, TRUE)
                AND COALESCE((p.canais_json ->> 'push')::boolean, TRUE)
                AND COALESCE(p.frequencia, 'instant') = 'instant'`
          );
          for (const habito of habitos) {
            const horario = String(habito.horario || "").slice(0, 5);
            const agoraLocal = String(habito.hora_local || "").slice(0, 5);
            const nowMin = Number(agoraLocal.slice(0, 2)) * 60 + Number(agoraLocal.slice(3, 5));
            const targetMin = Number(horario.slice(0, 2)) * 60 + Number(horario.slice(3, 5));
            const diff = targetMin - nowMin;
            if (horario && diff >= 0 && diff <= 5) {
              pendentes.push({
                usuario_id: habito.usuario_id,
                categoria: "habitos",
                tipo: "habitos.lembrete",
                titulo: `Hora do habito: ${habito.titulo}`,
                mensagem: `Nao se esqueca de: ${habito.titulo}.`,
                origem_modulo: "habitos",
                origem_id: Number(habito.id || 0) || null,
                chave_dedupe: `job:habitos:${habito.usuario_id}:${habito.id}:${habito.data_local}:${horario}`,
              });
            }
          }

          const unicos = [...new Map(pendentes.map((item) => [item.chave_dedupe, item])).values()];
          let criadas = 0;
          for (const item of unicos) {
            const [result] = await connection.query(
              `INSERT INTO notificacoes
                (usuario_id, categoria, titulo, mensagem, tipo, origem_modulo, origem_id, chave_dedupe)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (usuario_id, chave_dedupe) DO NOTHING`,
              [item.usuario_id, item.categoria, item.titulo, item.mensagem, item.tipo, item.origem_modulo, item.origem_id, item.chave_dedupe]
            );
            criadas += Number(result?.affectedRows || 0);
          }

          return { bloqueado: false, criadas, removidas_lidas_antigas: removidasLidasAntigas };
        });
      } catch (error) {
        logger.error("Falha no job de notificacoes:", error);
        throw error;
      }
    },
  };
}
