export function criarJobPurgeAdminSoftDelete({ pool, logger }) {
  return {
    async executar() {
      try {
        return await pool.transaction(async (connection) => {
          const [lockRows] = await connection.query(
            "SELECT pg_try_advisory_xact_lock(hashtext($1)) AS locked",
            ["sbe_admin_soft_delete_purge_lock"]
          );
          if (!lockRows?.[0]?.locked) return { bloqueado: true, removidos: 0 };
          const [result] = await connection.query(
            `DELETE FROM usuarios
             WHERE status_conta = 'soft_deleted'
               AND purge_agendado_em IS NOT NULL
               AND purge_agendado_em <= NOW()`
          );
          return { bloqueado: false, removidos: Number(result?.affectedRows || 0) };
        });
      } catch (error) {
        logger.error("Falha no job de purge admin soft delete:", error);
        throw error;
      }
    },
  };
}
