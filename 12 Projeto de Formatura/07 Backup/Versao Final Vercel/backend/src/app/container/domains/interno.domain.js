import { criarInternoService } from "#features/interno/services/interno.service.js";
import { criarInternoController } from "#features/interno/controllers/interno.controller.js";
import { criarJobNotificacoes } from "#services/jobs/notificacoes.job.js";
import { criarJobPurgeAdminSoftDelete } from "#services/jobs/admin-purge.job.js";
import { criarJobRetencaoSeguranca } from "#services/jobs/security-retention.job.js";

export function registrarInternoDomain({
  pool,
  logger,
  retentionDays,
  revokedSessionRetentionDays,
  loginAuditRetentionDays,
  rateLimitRetentionHours,
}) {
  const jobNotificacoes = criarJobNotificacoes({
    pool,
    logger,
    retentionDays,
  });
  const jobPurgeAdminSoftDelete = criarJobPurgeAdminSoftDelete({
    pool,
    logger,
  });
  const jobRetencaoSeguranca = criarJobRetencaoSeguranca({
    pool,
    logger,
    revokedSessionRetentionDays,
    loginAuditRetentionDays,
    rateLimitRetentionHours,
  });
  const internoService = criarInternoService({
    jobNotificacoes,
    jobPurgeAdminSoftDelete,
    jobRetencaoSeguranca,
  });
  const internoController = criarInternoController({ internoService });

  return {
    jobNotificacoes,
    jobPurgeAdminSoftDelete,
    jobRetencaoSeguranca,
    internoService,
    internoController,
  };
}
