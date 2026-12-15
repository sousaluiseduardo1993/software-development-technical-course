import type { AdminSummaryModel, AdminUserDetailModel } from "@/types/models";

type PlanFormBase = {
  level: string;
  cycle: string;
  status: string;
};

type InvoiceFormBase = {
  id: string;
  status: string;
};

export function getSelectedUserDerivedState(
  selectedUser: AdminUserDetailModel | null
): {
  selectedRole: string;
  selectedStatus: string;
  selectedEmail: string;
  hasSelectedUser: boolean;
} {
  const normalizedRole = String(selectedUser?.profile?.role || "user").toLowerCase();
  const normalizedStatus = String(selectedUser?.profile?.accountStatus || "active").toLowerCase();
  const normalizedEmail = String(selectedUser?.profile?.email || "");

  return {
    selectedRole: normalizedRole,
    selectedStatus: normalizedStatus,
    selectedEmail: normalizedEmail,
    hasSelectedUser: Boolean(selectedUser?.profile?.id),
  };
}

export function buildAdminSummaryCards(
  summary: AdminSummaryModel | null,
  formatCurrency: (value: number) => string
): Array<{ label: string; value: string | number }> {
  return [
    { label: "Usuários", value: Number(summary?.totalUsers || 0) },
    { label: "Admins ativos", value: Number(summary?.totalAdmins || 0) },
    { label: "Bloqueados", value: Number(summary?.totalBlocked || 0) },
    { label: "Soft delete", value: Number(summary?.totalSoftDeleted || 0) },
    { label: "Sessões ativas", value: Number(summary?.activeSessions || 0) },
    { label: "Faturas", value: Number(summary?.totalInvoices || 0) },
    { label: "Receita paga", value: formatCurrency(Number(summary?.paidRevenueCents || 0)) },
    { label: "Receita pendente", value: formatCurrency(Number(summary?.pendingRevenueCents || 0)) },
  ];
}

export function syncPlanFormFromSelectedUser<TPlanForm extends PlanFormBase>(
  selectedUser: AdminUserDetailModel | null,
  currentForm: TPlanForm
): TPlanForm {
  const plan = selectedUser?.plan;
  if (!plan) return currentForm;

  return {
    ...currentForm,
    level: String(plan.level || "free"),
    cycle: String(plan.cycle || "monthly"),
    status: String(plan.status || "active"),
  };
}

export function syncInvoiceFormFromSelectedUser<TInvoiceForm extends InvoiceFormBase>(
  selectedUser: AdminUserDetailModel | null,
  currentForm: TInvoiceForm
): TInvoiceForm {
  const invoices = selectedUser?.invoices || [];
  const selectedInvoice = invoices.find(
    (invoice) => String(invoice.id) === String(currentForm.id)
  );
  if (selectedInvoice) {
    return { ...currentForm, status: String(selectedInvoice.status || "pending") };
  }

  return {
    ...currentForm,
    id: invoices.length ? String(invoices[0]?.id || "") : "",
    status: invoices.length ? String(invoices[0]?.status || "pending") : "pending",
  };
}
