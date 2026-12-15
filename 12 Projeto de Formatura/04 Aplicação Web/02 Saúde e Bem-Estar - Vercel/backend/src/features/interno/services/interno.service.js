export function criarInternoService({ jobNotificacoes, jobPurgeAdminSoftDelete, jobRetencaoSeguranca }) {
  return {
    async executarJobNotificacoes() {
      return jobNotificacoes.executar();
    },

    async executarJobPurgeAdminSoftDelete() {
      return jobPurgeAdminSoftDelete.executar();
    },

    async executarJobRetencaoSeguranca() {
      return jobRetencaoSeguranca.executar();
    },
  };
}
