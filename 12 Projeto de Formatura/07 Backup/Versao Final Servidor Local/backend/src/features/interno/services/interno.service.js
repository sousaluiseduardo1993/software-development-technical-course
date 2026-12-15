export function criarInternoService({ jobNotificacoes, jobPurgeAdminSoftDelete }) {
  return {
    async executarJobNotificacoes() {
      return jobNotificacoes.executar();
    },

    async executarJobPurgeAdminSoftDelete() {
      return jobPurgeAdminSoftDelete.executar();
    },
  };
}
