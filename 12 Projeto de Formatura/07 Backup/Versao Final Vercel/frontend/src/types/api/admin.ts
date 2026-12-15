import type { Identifier } from "@/types/api/common";
import type { AccountPlanMetricsDto } from "@/types/api/account";

export type AdminPlanLevel = "free" | "trial" | "pro";
export type AdminPlanStatus = "active" | "canceled" | "past_due";
export type AdminInvoiceStatus = "paid" | "pending" | "trial" | "canceled";
export type AdminAccountStatus = "active" | "blocked" | "soft_deleted";
export type AdminUserRole = "user" | "admin";

export type AdminUsersFilters = {
  page: number;
  limit: number;
  term: string;
  role: string;
  planStatus: string;
  accountStatus: string;
  includeDeleted: boolean;
};

export type AdminAuditFilters = {
  page: number;
  limit: number;
  action: string;
  status: string;
  adminId: string;
  targetId: string;
  startDate: string;
  endDate: string;
};

export type AdminPlanDto = {
  nivel?: AdminPlanLevel;
  ciclo?: string;
  status?: AdminPlanStatus;
};

export type AdminInvoiceDto = {
  id?: Identifier;
  data_fatura?: string;
  valor_centavos?: number;
  moeda?: string;
  status?: AdminInvoiceStatus;
};

export type AdminSessionDto = {
  id?: Identifier;
  dispositivo?: string;
  navegador?: string;
  ip?: string;
  ultimo_acesso?: string;
  revogada_em?: string | null;
  motivo_revogacao?: string;
  ativa?: boolean;
};

export type AdminLoginAuditDto = {
  id?: Identifier;
  dispositivo?: string;
  navegador?: string;
  ip?: string;
  localizacao?: string;
  status?: string;
  data_login?: string;
};

export type AdminUserListItemDto = {
  id: Identifier;
  nome?: string;
  email?: string;
  role?: string;
  status_conta?: string;
  status_conta_motivo?: string;
  bloqueada_em?: string | null;
  soft_deleted_em?: string | null;
  purge_agendado_em?: string | null;
  criado_em?: string;
  plano?: AdminPlanDto;
  sessoes_ativas?: number;
  total_pago_centavos?: number;
};

export type AdminUsersListResponseDto = {
  items: AdminUserListItemDto[];
  total: number;
  pagina?: number;
  limite?: number;
  total_paginas?: number;
};

export type AdminUserSummaryDto = {
  id?: Identifier;
  nome?: string;
  email?: string;
  role?: string;
  status_conta?: string;
  status_conta_motivo?: string;
  bloqueada_em?: string | null;
  soft_deleted_em?: string | null;
  purge_agendado_em?: string | null;
  restaurada_em?: string | null;
  email_pendente?: string | null;
  telefone?: string;
  idioma?: string;
  fuso_horario?: string;
  criado_em?: string;
};

export type AdminFinancialDetailDto = {
  plano?: {
    nivel?: string;
    ciclo?: string;
    status?: string;
    fim_teste?: string | null;
    quota?: AccountPlanMetricsDto;
    uso?: AccountPlanMetricsDto;
  };
  metodo_pagamento?: {
    mascara?: string;
  } | null;
  total_pago_centavos?: number;
  faturas?: AdminInvoiceDto[];
};

export type AdminSecurityDetailDto = {
  sessoes?: AdminSessionDto[];
  auditoria_login?: AdminLoginAuditDto[];
};

export type AdminUserDetailDto = {
  usuario?: AdminUserSummaryDto;
  financeiro?: AdminFinancialDetailDto;
  seguranca?: AdminSecurityDetailDto;
};

export type AdminSummaryDto = {
  total_usuarios?: number;
  total_admins?: number;
  total_bloqueados?: number;
  total_soft_deleted?: number;
  receita_paga_centavos?: number;
  total_sessoes_ativas?: number;
  total_faturas?: number;
  receita_pendente_centavos?: number;
  distribuicao_planos?: Array<{ nivel?: AdminPlanLevel; total?: number }>;
  alertas?: Array<{
    tipo?: string;
    severidade?: "info" | "warning" | "error";
    titulo?: string;
    mensagem?: string;
    total?: number;
  }>;
  usuarios_muitas_sessoes?: Array<{
    id?: Identifier;
    nome?: string;
    email?: string;
    total_sessoes_ativas?: number;
  }>;
  soft_deleted_proximos_purge?: Array<{
    id?: Identifier;
    nome?: string;
    email?: string;
    purge_agendado_em?: string | null;
  }>;
  faturas_pendentes?: Array<{
    id?: Identifier;
    usuario_id?: Identifier;
    nome?: string;
    email?: string;
    data_fatura?: string;
    valor_centavos?: number;
    moeda?: string;
  }>;
  auditoria_recente?: AdminAuditItemDto[];
};

export type AdminAuditActorDto = {
  id?: Identifier;
  nome?: string;
  email?: string;
};

export type AdminAuditTargetDto = {
  id?: Identifier;
  nome?: string;
  email?: string;
};

export type AdminAuditDetailsDto = {
  correlation_id?: string;
  motivo?: string | null;
  de?: string;
  para?: string;
  canal?: string;
  total_revogadas?: number;
};

export type AdminAuditItemDto = {
  id: Identifier;
  acao?: string;
  status?: string;
  criado_em?: string;
  ip?: string;
  user_agent?: string;
  admin?: AdminAuditActorDto | null;
  alvo?: AdminAuditTargetDto | null;
  detalhes?: AdminAuditDetailsDto;
};

export type AdminAuditListResponseDto = {
  items: AdminAuditItemDto[];
  total: number;
  pagina?: number;
  limite?: number;
  total_paginas?: number;
};

export type AdminDiagnosticDto = {
  notificacoes?: { total?: number; lidas?: number; nao_lidas?: number };
  sessoes?: { ativas?: number; revogadas?: number };
  logins?: { total?: number };
  faturas?: { total?: number; por_status?: Partial<Record<AdminInvoiceStatus, number>> };
  habitos?: { ativos?: number; inativos?: number };
  treinos?: { total?: number };
  refeicoes?: { total?: number };
  agenda?: { futuros?: number; passados?: number };
  hidratacao?: { dias?: number; registros?: number };
  alertas?: Array<{ tipo?: string; severidade?: string; mensagem?: string }>;
  auditoria_recente?: AdminAuditItemDto[];
};

export type AdminMaintenanceScopeDto = {
  acao?: string;
  modulo?: string;
  de?: string;
  ate?: string;
};

export type AdminMaintenancePayload = AdminMaintenanceScopeDto & {
  reason?: string;
  expectedCount?: number;
  confirmation?: string;
  confirmEmail?: string;
};

export type AdminMaintenancePreflightDto = {
  acao?: string;
  total_afetado?: number;
  detalhes?: Record<string, number>;
  destrutiva?: boolean;
  confirmacao_exigida?: boolean;
};

export type AdminStepUpResponseDto = {
  step_up_token?: string;
  expira_em?: string | number | Date;
};

export type AdminRoleChangePayload = {
  reason?: string;
};

export type AdminStatusChangePayload = {
  status?: string;
  reason?: string;
};

export type AdminDeleteUserPayload = {
  confirmation?: string;
  confirmEmail?: string;
  reason?: string;
};

export type AdminResetPasswordPayload = {
  reason?: string;
  channel?: string;
};

export type AdminUpdatePlanPayload = {
  level?: AdminPlanLevel;
  cycle?: string;
  status?: AdminPlanStatus;
  reason?: string;
};

export type AdminUpdateInvoiceStatusPayload = {
  status?: AdminInvoiceStatus;
  reason?: string;
};

export type AdminActionResponseDto = {
  success?: boolean;
  mensagem?: string;
};
