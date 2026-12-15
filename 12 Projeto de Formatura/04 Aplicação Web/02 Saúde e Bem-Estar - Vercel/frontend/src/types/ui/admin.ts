import type { Identifier } from "@/types/global";
import type { AdminInvoiceStatus, AdminPlanLevel, AdminPlanStatus } from "@/types/api/admin";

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

export type AdminRoleChangeInput = {
  reason?: string;
};

export type AdminStatusChangeInput = {
  status?: string;
  reason?: string;
};

export type AdminDeleteUserInput = {
  confirmation?: string;
  confirmEmail?: string;
  reason?: string;
};

export type AdminResetPasswordInput = {
  reason?: string;
  channel?: string;
};

export type AdminUpdatePlanInput = {
  level?: AdminPlanLevel;
  cycle?: string;
  status?: AdminPlanStatus;
  reason?: string;
};

export type AdminUpdateInvoiceStatusInput = {
  status?: AdminInvoiceStatus;
  reason?: string;
};

export type AdminMaintenanceScope = {
  action: string;
  module?: string;
  startDate?: string;
  endDate?: string;
};

export type AdminMaintenanceInput = AdminMaintenanceScope & {
  reason?: string;
  expectedCount?: number;
  confirmation?: string;
  confirmEmail?: string;
};

export type AdminActionWithId<TPayload> = {
  id: Identifier;
  payload: TPayload;
};
