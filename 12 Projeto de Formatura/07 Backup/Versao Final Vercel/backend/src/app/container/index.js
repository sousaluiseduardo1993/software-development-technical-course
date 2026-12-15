import { pool } from "#database/connection.js";
import { logger } from "#shared/logging/logger.js";
import { env } from "#app/config/env.js";
import { criarContaRepositorio } from "#features/conta/repositories/conta.repository.js";
import {
  registrarAdminDomain,
  registrarAgendaDomain,
  registrarAutenticacaoDomain,
  registrarContaDomain,
  registrarExportacaoDomain,
  registrarHabitosDomain,
  registrarHidratacaoDomain,
  registrarInternoDomain,
  registrarNotificacoesDomain,
  registrarRefeicoesDomain,
  registrarTreinosDomain,
} from "#app/container/domains/index.js";

export function criarContainer() {
  const contaRepositorio = criarContaRepositorio({ pool });

  const notificacoesDomain = registrarNotificacoesDomain({ pool, logger });
  const autenticacaoDomain = registrarAutenticacaoDomain({
    pool,
    contaRepositorio,
  });
  const contaDomain = registrarContaDomain({
    pool,
    contaRepositorio,
    autenticacaoRepositorio: autenticacaoDomain.autenticacaoRepositorio,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const habitosDomain = registrarHabitosDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const refeicoesDomain = registrarRefeicoesDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const treinosDomain = registrarTreinosDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const hidratacaoDomain = registrarHidratacaoDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const agendaDomain = registrarAgendaDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const exportacaoDomain = registrarExportacaoDomain({
    pool,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
  });
  const adminDomain = registrarAdminDomain({
    pool,
    autenticacaoService: autenticacaoDomain.autenticacaoService,
  });
  const internoDomain = registrarInternoDomain({
    pool,
    logger,
    retentionDays: env.notificationsRetentionDays,
    revokedSessionRetentionDays: env.revokedSessionRetentionDays,
    loginAuditRetentionDays: env.loginAuditRetentionDays,
    rateLimitRetentionHours: env.rateLimitRetentionHours,
  });

  return {
    pool,
    logger,
    autenticacaoRepositorio: autenticacaoDomain.autenticacaoRepositorio,
    contaRepositorio: contaDomain.contaRepositorio,
    autenticacaoService: autenticacaoDomain.autenticacaoService,
    contaService: contaDomain.contaService,
    habitosService: habitosDomain.habitosService,
    refeicoesService: refeicoesDomain.refeicoesService,
    treinosService: treinosDomain.treinosService,
    hidratacaoService: hidratacaoDomain.hidratacaoService,
    agendaService: agendaDomain.agendaService,
    notificacoesService: notificacoesDomain.notificacoesService,
    notificacoesPublisher: notificacoesDomain.notificacoesPublisher,
    exportacaoService: exportacaoDomain.exportacaoService,
    adminService: adminDomain.adminService,
    internoService: internoDomain.internoService,
    autenticacaoController: autenticacaoDomain.autenticacaoController,
    contaController: contaDomain.contaController,
    habitosController: habitosDomain.habitosController,
    refeicoesController: refeicoesDomain.refeicoesController,
    treinosController: treinosDomain.treinosController,
    hidratacaoController: hidratacaoDomain.hidratacaoController,
    agendaController: agendaDomain.agendaController,
    notificacoesController: notificacoesDomain.notificacoesController,
    exportacaoController: exportacaoDomain.exportacaoController,
    adminController: adminDomain.adminController,
    internoController: internoDomain.internoController,
  };
}
