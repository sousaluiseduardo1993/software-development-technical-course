import type { Identifier } from "@/types/global";

export type AdminPlanLevel = "free" | "trial" | "pro";
export type AdminPlanStatus = "active" | "canceled" | "past_due";
export type AdminInvoiceStatus = "paid" | "pending" | "trial" | "canceled";

export type AdminMaintenancePreflightModel = {
  acao?: string;
  total_afetado?: number;
  detalhes?: Record<string, number>;
  destrutiva?: boolean;
  confirmacao_exigida?: boolean;
};

export type AdminMetricsModel = Record<string, number>;

export type AdminUserListItemModel = {
  id: Identifier;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  planLevel?: AdminPlanLevel;
  planStatus: string;
  planCycle?: string;
  activeSessions?: number;
  totalPaidCents?: number;
  createdAt: string;
  raw: unknown;
};

export type AdminUserProfileModel = {
  id: Identifier;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  accountStatusReason: string;
  blockedAt: string | null;
  softDeletedAt: string | null;
  purgeAt: string | null;
  restoredAt: string | null;
  pendingEmail: string | null;
  phone: string;
  lang: string;
  timezone: string;
  createdAt: string;
};

export type AdminPlanModel = {
  level: string;
  cycle: string;
  status: string;
  trialEndsAt: string | null;
  quota?: AdminMetricsModel;
  usage?: AdminMetricsModel;
  usagePercent?: number;
};

export type AdminInvoiceModel = {
  id: Identifier;
  date: string;
  amountCents: number;
  currency: string;
  status: string;
  raw: unknown;
};

export type AdminSessionModel = {
  id: Identifier;
  device: string;
  browser: string;
  ip: string;
  lastActive: string;
  revokedAt: string | null;
  revokeReason: string;
  raw: unknown;
};

export type AdminLoginAuditModel = {
  id: Identifier;
  device: string;
  browser: string;
  ip: string;
  location: string;
  status: string;
  date: string;
  raw: unknown;
};

export type AdminUserDetailModel = {
  profile: AdminUserProfileModel | null;
  plan: AdminPlanModel;
  paymentMask: string;
  totalPaidCents: number;
  invoices: AdminInvoiceModel[];
  sessions: AdminSessionModel[];
  loginAudit: AdminLoginAuditModel[];
  raw: unknown;
};

export type AdminAuditDetailsModel = {
  correlationId: string;
  reason: string;
  from: string;
  to: string;
  channel: string;
  totalRevoked: number;
  raw: unknown;
};

export type AdminAuditModel = {
  id: Identifier;
  action: string;
  status: string;
  createdAt: string;
  ip: string;
  userAgent: string;
  adminId: Identifier | null;
  adminName: string;
  adminEmail: string;
  targetId: Identifier | null;
  targetName: string;
  targetEmail: string;
  details: AdminAuditDetailsModel;
  raw: unknown;
};

export type AdminSummaryModel = {
  totalUsers: number;
  totalAdmins: number;
  totalBlocked: number;
  totalSoftDeleted: number;
  paidRevenueCents: number;
  activeSessions: number;
  totalInvoices: number;
  pendingRevenueCents: number;
  planDistribution: Array<{ level: AdminPlanLevel; total: number }>;
  alerts: Array<{ type: string; severity: "info" | "warning" | "error"; title: string; message: string; total: number }>;
  usersWithManySessions: Array<{ id: Identifier; name: string; email: string; activeSessions: number }>;
  softDeletedNearPurge: Array<{ id: Identifier; name: string; email: string; purgeAt: string | null }>;
  pendingInvoices: Array<{ id: Identifier; userId: Identifier; name: string; email: string; date: string; amountCents: number; currency: string }>;
  recentAudit: AdminAuditModel[];
  raw: unknown;
};

export type AdminDiagnosticModel = {
  notifications: { total: number; read: number; unread: number };
  sessions: { active: number; revoked: number };
  logins: number;
  invoices: { total: number; byStatus: Partial<Record<AdminInvoiceStatus, number>> };
  habits: { active: number; inactive: number };
  workouts: number;
  meals: number;
  agenda: { future: number; past: number };
  hydration: { days: number; records: number };
  alerts: Array<{ type: string; severity: string; message: string }>;
  recentAudit: AdminAuditModel[];
  raw: unknown;
};
