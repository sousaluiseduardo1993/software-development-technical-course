import type {
  AdminAuditDetailsDto,
  AdminDiagnosticDto,
  AdminAuditItemDto,
  AdminSummaryDto,
  AdminUserDetailDto,
  AdminUserListItemDto,
  Identifier,
} from "@/types/api";
import type {
  AdminAuditDetailsModel,
  AdminAuditModel,
  AdminDiagnosticModel,
  AdminSummaryModel,
  AdminUserDetailModel,
  AdminUserListItemModel,
} from "@/types/models";

function toIdentifier(value: unknown, fallback: Identifier = ""): Identifier {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) return value;
  return fallback;
}

function toText(value: unknown, fallback = ""): string {
  return String(value ?? fallback).trim() || fallback;
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toPlanLevel(value: unknown): "free" | "trial" | "pro" {
  const normalized = toText(value, "free").toLowerCase();
  return normalized === "trial" || normalized === "pro" ? normalized : "free";
}

function toPlanStatus(value: unknown): "active" | "canceled" | "past_due" {
  const normalized = toText(value, "active").toLowerCase();
  return normalized === "canceled" || normalized === "past_due" ? normalized : "active";
}

function toInvoiceStatus(value: unknown): "paid" | "pending" | "trial" | "canceled" {
  const normalized = toText(value, "pending").toLowerCase();
  if (normalized === "paid" || normalized === "trial" || normalized === "canceled") return normalized;
  return "pending";
}

function toMetrics(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, Math.max(0, toNumber(item))])
  );
}

function calculateUsagePercent(quota: Record<string, number>, usage: Record<string, number>): number {
  const totalQuota = Object.values(quota).reduce((sum, value) => sum + value, 0);
  const totalUsage = Object.values(usage).reduce((sum, value) => sum + value, 0);
  if (!totalQuota) return 0;
  return Math.min(100, Math.round((totalUsage / totalQuota) * 100));
}

export function mapAdminSummaryDtoToModel(dto: AdminSummaryDto | null | undefined): AdminSummaryModel {
  const source = dto || {};

  return {
    totalUsers: toNumber(source.total_usuarios),
    totalAdmins: toNumber(source.total_admins),
    totalBlocked: toNumber(source.total_bloqueados),
    totalSoftDeleted: toNumber(source.total_soft_deleted),
    paidRevenueCents: toNumber(source.receita_paga_centavos),
    activeSessions: toNumber(source.total_sessoes_ativas),
    totalInvoices: toNumber(source.total_faturas),
    pendingRevenueCents: toNumber(source.receita_pendente_centavos),
    planDistribution: (source.distribuicao_planos || []).map((item) => ({
      level: toPlanLevel(item.nivel),
      total: toNumber(item.total),
    })),
    alerts: (source.alertas || []).map((item) => ({
      type: toText(item.tipo),
      severity: item.severidade === "error" || item.severidade === "warning" ? item.severidade : "info",
      title: toText(item.titulo),
      message: toText(item.mensagem),
      total: toNumber(item.total),
    })),
    usersWithManySessions: (source.usuarios_muitas_sessoes || []).map((item) => ({
      id: toIdentifier(item.id),
      name: toText(item.nome),
      email: toText(item.email),
      activeSessions: toNumber(item.total_sessoes_ativas),
    })),
    softDeletedNearPurge: (source.soft_deleted_proximos_purge || []).map((item) => ({
      id: toIdentifier(item.id),
      name: toText(item.nome),
      email: toText(item.email),
      purgeAt: item.purge_agendado_em || null,
    })),
    pendingInvoices: (source.faturas_pendentes || []).map((item) => ({
      id: toIdentifier(item.id),
      userId: toIdentifier(item.usuario_id),
      name: toText(item.nome),
      email: toText(item.email),
      date: toText(item.data_fatura),
      amountCents: toNumber(item.valor_centavos),
      currency: toText(item.moeda, "BRL"),
    })),
    recentAudit: (source.auditoria_recente || []).map(mapAdminAuditItemDtoToModel),
    raw: source,
  };
}

export function mapAdminUserListItemDtoToModel(dto: AdminUserListItemDto): AdminUserListItemModel {
  return {
    id: toIdentifier(dto.id),
    name: toText(dto.nome),
    email: toText(dto.email),
    role: toText(dto.role, "user"),
    accountStatus: toText(dto.status_conta, "active"),
    planLevel: toPlanLevel(dto.plano?.nivel),
    planStatus: toPlanStatus(dto.plano?.status),
    planCycle: toText(dto.plano?.ciclo, "monthly"),
    activeSessions: toNumber(dto.sessoes_ativas),
    totalPaidCents: toNumber(dto.total_pago_centavos),
    createdAt: toText(dto.criado_em),
    raw: dto,
  };
}

function mapAuditDetailsDtoToModel(details: AdminAuditDetailsDto | undefined): AdminAuditDetailsModel {
  const source = details || {};
  return {
    correlationId: toText(source.correlation_id),
    reason: toText(source.motivo),
    from: toText(source.de),
    to: toText(source.para),
    channel: toText(source.canal),
    totalRevoked: toNumber(source.total_revogadas),
    raw: source,
  };
}

export function mapAdminAuditItemDtoToModel(dto: AdminAuditItemDto): AdminAuditModel {
  return {
    id: toIdentifier(dto.id),
    action: toText(dto.acao),
    status: toText(dto.status),
    createdAt: toText(dto.criado_em),
    ip: toText(dto.ip),
    userAgent: toText(dto.user_agent),
    adminId: dto.admin?.id != null ? toIdentifier(dto.admin.id) : null,
    adminName: toText(dto.admin?.nome),
    adminEmail: toText(dto.admin?.email),
    targetId: dto.alvo?.id != null ? toIdentifier(dto.alvo.id) : null,
    targetName: toText(dto.alvo?.nome),
    targetEmail: toText(dto.alvo?.email),
    details: mapAuditDetailsDtoToModel(dto.detalhes),
    raw: dto,
  };
}

export function mapAdminUserDetailDtoToModel(dto: AdminUserDetailDto): AdminUserDetailModel {
  const user = dto.usuario;
  const financial = dto.financeiro;
  const security = dto.seguranca;
  const plan = financial?.plano;
  const quota = toMetrics(plan?.quota);
  const usage = toMetrics(plan?.uso);

  return {
    profile: user
      ? {
          id: toIdentifier(user.id),
          name: toText(user.nome),
          email: toText(user.email),
          role: toText(user.role, "user"),
          accountStatus: toText(user.status_conta, "active"),
          accountStatusReason: toText(user.status_conta_motivo),
          blockedAt: user.bloqueada_em || null,
          softDeletedAt: user.soft_deleted_em || null,
          purgeAt: user.purge_agendado_em || null,
          restoredAt: user.restaurada_em || null,
          pendingEmail: user.email_pendente || null,
          phone: toText(user.telefone),
          lang: toText(user.idioma, "pt-BR"),
          timezone: toText(user.fuso_horario, "America/Sao_Paulo"),
          createdAt: toText(user.criado_em),
        }
      : null,
    plan: {
      level: toPlanLevel(plan?.nivel),
      cycle: toText(plan?.ciclo, "monthly"),
      status: toPlanStatus(plan?.status),
      trialEndsAt: plan?.fim_teste || null,
      quota,
      usage,
      usagePercent: calculateUsagePercent(quota, usage),
    },
    paymentMask: toText(financial?.metodo_pagamento?.mascara),
    totalPaidCents: toNumber(financial?.total_pago_centavos),
    invoices: (financial?.faturas || []).map((item) => ({
      id: toIdentifier(item.id),
      date: toText(item.data_fatura),
      amountCents: toNumber(item.valor_centavos),
      currency: toText(item.moeda, "BRL"),
      status: toInvoiceStatus(item.status),
      raw: item,
    })),
    sessions: (security?.sessoes || []).map((item) => ({
      id: toIdentifier(item.id),
      device: toText(item.dispositivo),
      browser: toText(item.navegador),
      ip: toText(item.ip),
      lastActive: toText(item.ultimo_acesso),
      revokedAt: item.revogada_em || null,
      revokeReason: toText(item.motivo_revogacao),
      raw: item,
    })),
    loginAudit: (security?.auditoria_login || []).map((item) => ({
      id: toIdentifier(item.id),
      device: toText(item.dispositivo),
      browser: toText(item.navegador),
      ip: toText(item.ip),
      location: toText(item.localizacao),
      status: toText(item.status),
      date: toText(item.data_login),
      raw: item,
    })),
    raw: dto,
  };
}

export function mapAdminDiagnosticDtoToModel(dto: AdminDiagnosticDto): AdminDiagnosticModel {
  const source = dto || {};
  return {
    notifications: {
      total: toNumber(source.notificacoes?.total),
      read: toNumber(source.notificacoes?.lidas),
      unread: toNumber(source.notificacoes?.nao_lidas),
    },
    sessions: {
      active: toNumber(source.sessoes?.ativas),
      revoked: toNumber(source.sessoes?.revogadas),
    },
    logins: toNumber(source.logins?.total),
    invoices: {
      total: toNumber(source.faturas?.total),
      byStatus: source.faturas?.por_status || {},
    },
    habits: {
      active: toNumber(source.habitos?.ativos),
      inactive: toNumber(source.habitos?.inativos),
    },
    workouts: toNumber(source.treinos?.total),
    meals: toNumber(source.refeicoes?.total),
    agenda: {
      future: toNumber(source.agenda?.futuros),
      past: toNumber(source.agenda?.passados),
    },
    hydration: {
      days: toNumber(source.hidratacao?.dias),
      records: toNumber(source.hidratacao?.registros),
    },
    alerts: (source.alertas || []).map((item) => ({
      type: toText(item.tipo),
      severity: toText(item.severidade, "info"),
      message: toText(item.mensagem),
    })),
    recentAudit: (source.auditoria_recente || []).map(mapAdminAuditItemDtoToModel),
    raw: source,
  };
}
