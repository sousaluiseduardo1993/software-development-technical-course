import express from "express";

export function criarRotasInterno(container) {
  const router = express.Router();

  router.get("/jobs/notificacoes", container.internoController.executarJobNotificacoes);
  router.get("/jobs/admin-soft-delete-purge", container.internoController.executarJobPurgeAdminSoftDelete);
  router.get("/jobs/security-retention", container.internoController.executarJobRetencaoSeguranca);

  router.post("/jobs/notificacoes", container.internoController.executarJobNotificacoes);
  router.post("/jobs/admin-soft-delete-purge", container.internoController.executarJobPurgeAdminSoftDelete);
  router.post("/jobs/security-retention", container.internoController.executarJobRetencaoSeguranca);

  return router;
}
