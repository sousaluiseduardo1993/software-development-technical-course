import { criarInternoService } from "#features/interno/services/interno.service.js";
import { criarInternoController } from "#features/interno/controllers/interno.controller.js";
import { criarJobNotificacoes } from "#services/jobs/notificacoes.job.js";
import { criarJobPurgeAdminSoftDelete } from "#services/jobs/admin-purge.job.js";

export function registrarInternoDomain({ pool, logger, retentionDays }) {
  const jobNotificacoes = criarJobNotificacoes({
    pool,
    logger,
    retentionDays,
  });
  const jobPurgeAdminSoftDelete = criarJobPurgeAdminSoftDelete({
    pool,
    logger,
  });
  const internoService = criarInternoService({ jobNotificacoes, jobPurgeAdminSoftDelete });
  const internoController = criarInternoController({ internoService });

  return {
    jobNotificacoes,
    jobPurgeAdminSoftDelete,
    internoService,
    internoController,
  };
}
