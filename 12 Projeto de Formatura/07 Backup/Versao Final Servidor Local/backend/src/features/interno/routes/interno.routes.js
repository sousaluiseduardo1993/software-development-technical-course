import express from "express";

export function criarRotasInterno(container) {
  const router = express.Router();

  router.post("/jobs/notificacoes", container.internoController.executarJobNotificacoes);
  router.post("/jobs/admin-soft-delete-purge", container.internoController.executarJobPurgeAdminSoftDelete);

  return router;
}
