import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useAuth } from "@/shared/auth/AuthProvider";
import { useAdminPanel } from "@/features/admin/hooks/useAdminPanel";
import {
  DEFAULT_INVOICE_FORM,
  DEFAULT_PLAN_FORM,
} from "@/features/admin/types/adminPage.constants";
import {
  buildAdminSummaryCards,
  getSelectedUserDerivedState,
  syncInvoiceFormFromSelectedUser,
  syncPlanFormFromSelectedUser,
} from "@/features/admin/utils/adminPage.selectors";
import {
  formatCurrency,
  formatDateTime,
  isStepUpError,
  statusLabel,
} from "@/features/admin/utils/adminFormatters";
import type { AdminInvoiceStatus, AdminPlanLevel, AdminPlanStatus } from "@/types/models/admin";

type PlanForm = {
  level: AdminPlanLevel;
  cycle: string;
  status: AdminPlanStatus;
  reason: string;
};

type InvoiceForm = {
  id: string;
  status: AdminInvoiceStatus;
  reason: string;
};

type PendingAction = (() => Promise<unknown>) | null;

export function useAdminPageController() {
  const { notify } = useNotify();
  const { user } = useAuth();
  const admin = useAdminPanel();
  const lastErrorToastRef = useRef("");

  const [tab, setTab] = useState("overview");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteReason, setInviteReason] = useState("");
  const [criticalReason, setCriticalReason] = useState("");
  const [stepUpDialogOpen, setStepUpDialogOpen] = useState(false);
  const [stepUpPassword, setStepUpPassword] = useState("");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteEmailConfirm, setDeleteEmailConfirm] = useState("");
  const [deletePhrase, setDeletePhrase] = useState("");
  const [deleteReason, setDeleteReason] = useState("");

  const [planForm, setPlanForm] = useState<PlanForm>({ ...DEFAULT_PLAN_FORM } as PlanForm);
  const [invoiceForm, setInvoiceForm] = useState<InvoiceForm>({ ...DEFAULT_INVOICE_FORM } as InvoiceForm);
  const selectedUser = admin.selectedUser;
  const selectedUserId = admin.selectedUserId;
  const selectedDetail =
    selectedUserId != null && String(selectedUser?.profile?.id || "") === String(selectedUserId)
      ? selectedUser
      : null;

  const { selectedRole, selectedStatus, selectedEmail, hasSelectedUser } = useMemo(
    () => getSelectedUserDerivedState(selectedDetail),
    [selectedDetail]
  );

  const summaryCards = useMemo(
    () => buildAdminSummaryCards(admin.summary, formatCurrency),
    [admin.summary]
  );

  const stepUpExpiresLabel = useMemo(() => {
    if (!admin.stepUp.expiresAt) return "";
    return formatDateTime(admin.stepUp.expiresAt);
  }, [admin.stepUp.expiresAt]);

  useEffect(() => {
    const nextError = String(admin.error || "").trim();
    if (!nextError) {
      lastErrorToastRef.current = "";
      return;
    }
    if (lastErrorToastRef.current === nextError) return;
    lastErrorToastRef.current = nextError;
    notify(nextError, "error");
  }, [admin.error, notify]);

  useEffect(() => {
    setPlanForm((current) => syncPlanFormFromSelectedUser(selectedDetail, current) as PlanForm);
  }, [selectedDetail]);

  useEffect(() => {
    setInvoiceForm((current) => ({
      ...(syncInvoiceFormFromSelectedUser(selectedDetail, current) as InvoiceForm),
      reason: "",
    }));
  }, [selectedDetail]);

  const requireReason = useCallback((reason: string): boolean => {
    if (String(reason || "").trim().length >= 8) return true;
    notify("Informe um motivo com pelo menos 8 caracteres.", "warning");
    return false;
  }, [notify]);

  const onOpenDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(true);
  }, []);

  const onCloseDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(false);
    setDeleteEmailConfirm("");
    setDeletePhrase("");
    setDeleteReason("");
  }, []);

  const onCloseStepUpDialog = useCallback(() => {
    setStepUpDialogOpen(false);
    setStepUpPassword("");
    setPendingAction(null);
  }, []);

  const runCritical = useCallback(
    async (action: () => Promise<unknown>, successMessage = "") => {
      const guardedAction = async () => {
        const response = await action();
        if (successMessage) {
          notify(successMessage, "success");
        }
        return response;
      };

      try {
        return await guardedAction();
      } catch (actionError) {
        if (isStepUpError(actionError)) {
          setPendingAction(() => guardedAction);
          setStepUpDialogOpen(true);
          notify("Confirme sua senha de admin para continuar.", "info");
          return null;
        }
        throw actionError;
      }
    },
    [notify]
  );

  const onStepUpConfirm = useCallback(async () => {
    if (!stepUpPassword) {
      notify("Informe sua senha para confirmar o step-up.", "warning");
      return;
    }

    try {
      await admin.confirmStepUp(stepUpPassword);
      setStepUpPassword("");
      setStepUpDialogOpen(false);
      notify("Step-up confirmado.", "success");

      if (pendingAction) {
        const retry = pendingAction;
        setPendingAction(null);
        await retry();
      }
    } catch {
      // Error handled by useAdminPanel.
    }
  }, [admin, notify, pendingAction, stepUpPassword]);

  const onInviteAdmin = useCallback(
    async (event: Pick<FormEvent, "preventDefault">) => {
      event.preventDefault();
      const email = String(inviteEmail || "").trim();
      if (!email) return;
      if (!requireReason(inviteReason)) return;

      const response = await runCritical(
        () => admin.inviteAdmin(email, inviteReason),
        "Promoção de admin executada."
      );
      if (response !== null) {
        setInviteEmail("");
        setInviteReason("");
      }
    },
    [admin, inviteEmail, inviteReason, requireReason, runCritical]
  );

  const onToggleRole = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;
    if (!requireReason(criticalReason)) return;

    const nextRole = selectedRole === "admin" ? "user" : "admin";
    await runCritical(
      () => admin.changeRole(id, nextRole, criticalReason),
      `Papel atualizado para ${nextRole}.`
    );
  }, [admin, criticalReason, requireReason, runCritical, selectedRole, selectedUserId]);

  const onToggleStatus = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;
    if (!requireReason(criticalReason)) return;

    const nextStatus = selectedStatus === "blocked" ? "active" : "blocked";
    await runCritical(
      () => admin.updateUserStatus(id, nextStatus, criticalReason),
      `Status atualizado para ${statusLabel(nextStatus).toLowerCase()}.`
    );
  }, [admin, criticalReason, requireReason, runCritical, selectedStatus, selectedUserId]);

  const onRevokeSessions = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;
    if (!requireReason(criticalReason)) return;
    await runCritical(() => admin.revokeSessions(id, criticalReason), "Sessoes revogadas.");
  }, [admin, criticalReason, requireReason, runCritical, selectedUserId]);

  const onResetPassword = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;
    if (!requireReason(criticalReason)) return;
    await runCritical(
      () => admin.resetUserPassword(id, criticalReason, "web"),
      "Redefinicao de senha disparada."
    );
  }, [admin, criticalReason, requireReason, runCritical, selectedUserId]);

  const onRestore = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;
    if (!requireReason(criticalReason)) return;
    await runCritical(() => admin.restoreUser(id, criticalReason), "Conta restaurada.");
  }, [admin, criticalReason, requireReason, runCritical, selectedUserId]);

  const onDeleteConfirm = useCallback(async () => {
    const id = selectedUserId;
    if (id == null || String(id).trim() === "") return;

    const response = await runCritical(
      () =>
        admin.deleteUser(id, {
          confirmation: deletePhrase,
          confirmEmail: deleteEmailConfirm,
          reason: deleteReason,
        }),
      "Conta enviada para soft delete."
    );

    if (response !== null) {
      onCloseDeleteDialog();
    }
  }, [
    admin,
    deleteEmailConfirm,
    deletePhrase,
    deleteReason,
    onCloseDeleteDialog,
    runCritical,
    selectedUserId,
  ]);

  const onSubmitPlan = useCallback(
    async (event: Pick<FormEvent, "preventDefault">) => {
      event.preventDefault();
      const id = selectedUserId;
      if (id == null || String(id).trim() === "") return;
      if (!requireReason(planForm.reason)) return;

      await runCritical(() => admin.updateUserPlan(id, planForm), "Plano atualizado.");
    },
    [admin, planForm, requireReason, runCritical, selectedUserId]
  );

  const onSubmitInvoice = useCallback(
    async (event: Pick<FormEvent, "preventDefault">) => {
      event.preventDefault();
      if (!invoiceForm.id) {
        notify("Selecione uma fatura para atualizar.", "warning");
        return;
      }
      const selectedInvoice = selectedDetail?.invoices.find(
        (invoice) => String(invoice.id) === invoiceForm.id
      );
      if (!selectedInvoice) {
        notify("A fatura selecionada não pertence ao usuário atual.", "warning");
        return;
      }
      if (!requireReason(invoiceForm.reason)) return;
      if (String(selectedInvoice.status) === String(invoiceForm.status)) {
        notify("Escolha um status diferente do status atual da fatura.", "warning");
        return;
      }

      await runCritical(
        () => admin.updateInvoiceStatus(invoiceForm.id, invoiceForm),
        "Status de fatura atualizado."
      );
    },
    [admin, invoiceForm, notify, requireReason, runCritical, selectedDetail]
  );

  const onExportAudit = useCallback(async () => {
    try {
      await admin.exportAuditCsv();
      notify("CSV de auditoria exportado.", "success");
    } catch {
      // Error handled by useAdminPanel.
    }
  }, [admin, notify]);

  return {
    user,
    admin,
    tab,
    setTab,
    inviteEmail,
    setInviteEmail,
    inviteReason,
    setInviteReason,
    criticalReason,
    setCriticalReason,
    stepUpDialogOpen,
    setStepUpDialogOpen,
    stepUpPassword,
    setStepUpPassword,
    deleteDialogOpen,
    deleteEmailConfirm,
    setDeleteEmailConfirm,
    deletePhrase,
    setDeletePhrase,
    deleteReason,
    setDeleteReason,
    planForm,
    setPlanForm,
    invoiceForm,
    setInvoiceForm,
    selectedRole,
    selectedStatus,
    selectedEmail,
    hasSelectedUser,
    summaryCards,
    stepUpExpiresLabel,
    onInviteAdmin,
    onToggleRole,
    onToggleStatus,
    onRevokeSessions,
    onResetPassword,
    onRestore,
    onDeleteConfirm,
    onSubmitPlan,
    onSubmitInvoice,
    onExportAudit,
    onStepUpConfirm,
    onOpenDeleteDialog,
    onCloseDeleteDialog,
    onCloseStepUpDialog,
    runCritical,
    onQuickAction: (action: string) => {
      if (action === "blocked") {
        admin.updateFilters({ accountStatus: "blocked", includeDeleted: false });
        setTab("users");
      } else if (action === "deleted") {
        admin.updateFilters({ accountStatus: "soft_deleted", includeDeleted: true });
        setTab("users");
      } else if (action === "audit") {
        setTab("audit");
      } else if (action === "pending") {
        const firstPending = admin.summary?.pendingInvoices[0];
        if (firstPending?.userId != null) {
          admin.updateFilters({ page: 1, term: String(firstPending.userId), role: "", planStatus: "", accountStatus: "", includeDeleted: true });
          admin.setSelectedUserId(firstPending.userId);
        }
        setTab("billing");
      } else if (action === "maintenance") {
        setTab("maintenance");
      } else if (action === "clear") {
        admin.clearFilters();
        admin.clearAuditFilters();
      } else if (action === "refresh") {
        void admin.reload();
      }
    },
  };
}
