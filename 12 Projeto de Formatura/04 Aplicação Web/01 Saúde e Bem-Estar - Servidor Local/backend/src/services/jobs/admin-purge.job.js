export function criarJobPurgeAdminSoftDelete({ pool, logger }) {
  return {
    async executar() {
      const lockName = "mundo_fitness_admin_soft_delete_purge_lock";
      let conn = null;
      let lockAtivo = false;

      try {
        conn = await pool.getConnection();
        const [lockRows] = await conn.query("SELECT GET_LOCK(?, 0) AS locked", [lockName]);
        const lockValue = lockRows?.[0]?.locked;
        lockAtivo = lockValue === 1 || lockValue === true || lockValue === "1";

        if (!lockAtivo) {
          return { bloqueado: true, removidos: 0 };
        }

        const [result] = await conn.query(
          `DELETE FROM usuarios
           WHERE status_conta = 'soft_deleted'
             AND purge_agendado_em IS NOT NULL
             AND purge_agendado_em <= NOW()`
        );
        const removidos = Number(result?.affectedRows || 0);

        return {
          bloqueado: false,
          removidos,
        };
      } catch (erro) {
        logger.error("Falha no job de purge admin soft delete:", erro);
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
