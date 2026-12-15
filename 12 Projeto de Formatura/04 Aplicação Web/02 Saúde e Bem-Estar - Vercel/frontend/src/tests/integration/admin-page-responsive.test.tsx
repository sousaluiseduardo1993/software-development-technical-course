import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPage } from "@/features/admin/pages/AdminPage";

function createMatchMedia(isMobile: boolean) {
  return (query: string): MediaQueryList =>
    ({
      media: query,
      matches: isMobile && String(query || "").includes("max-width"),
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

function createBaseController() {
  const admin = {
    loading: false,
    refreshing: false,
    error: "",
    stepUp: { active: false, expiresAt: "" },
    clearStepUp: vi.fn(),
    reload: vi.fn(),
    filters: {},
    updateFilters: vi.fn(),
    users: [],
    usersTotal: 0,
    selectedUserId: null,
    setSelectedUserId: vi.fn(),
    selectedUser: null,
    auditFilters: {},
    updateAuditFilters: vi.fn(),
    audit: [],
  };

  return {
    user: { id: "admin-1" },
    admin,
    tab: "overview",
    setTab: vi.fn(),
    summaryCards: [],
    stepUpExpiresLabel: "",
    inviteEmail: "",
    setInviteEmail: vi.fn(),
    selectedRole: "user",
    selectedStatus: "active",
    selectedEmail: "alvo@dominio.com",
    criticalReason: "",
    setCriticalReason: vi.fn(),
    onInviteAdmin: vi.fn(),
    onToggleRole: vi.fn(),
    onToggleStatus: vi.fn(),
    onRevokeSessions: vi.fn(),
    onResetPassword: vi.fn(),
    onRestore: vi.fn(),
    onOpenDeleteDialog: vi.fn(),
    hasSelectedUser: false,
    planForm: {},
    setPlanForm: vi.fn(),
    invoiceForm: {},
    setInvoiceForm: vi.fn(),
    onSubmitPlan: vi.fn(),
    onSubmitInvoice: vi.fn(),
    onExportAudit: vi.fn(),
    stepUpDialogOpen: false,
    setStepUpDialogOpen: vi.fn(),
    stepUpPassword: "",
    setStepUpPassword: vi.fn(),
    onCloseStepUpDialog: vi.fn(),
    onStepUpConfirm: vi.fn(),
    deleteDialogOpen: false,
    onCloseDeleteDialog: vi.fn(),
    onDeleteConfirm: vi.fn(),
    deletePhrase: "",
    setDeletePhrase: vi.fn(),
    deleteEmailConfirm: "",
    setDeleteEmailConfirm: vi.fn(),
    deleteReason: "",
    setDeleteReason: vi.fn(),
  };
}

type AdminController = ReturnType<typeof createBaseController>;

function buildController(overrides: Partial<AdminController> = {}): AdminController {
  return {
    ...createBaseController(),
    ...overrides,
  };
}

const state = vi.hoisted<{ controller: AdminController | null }>(() => ({
  controller: null,
}));

function getController(): AdminController {
  if (!state.controller) {
    throw new Error("Controller admin não inicializado.");
  }

  return state.controller;
}

vi.mock("@/features/admin/hooks/useAdminPageController", () => ({
  useAdminPageController: () => state.controller,
}));

vi.mock("@/features/admin/components/AdminOverviewTab", () => ({
  AdminOverviewTab: () => <div data-testid="admin-overview-tab">Visão geral</div>,
}));

vi.mock("@/features/admin/components/AdminUsersTab", () => ({
  AdminUsersTab: () => <div data-testid="admin-users-tab">Usuários</div>,
}));

vi.mock("@/features/admin/components/AdminSecurityTab", () => ({
  AdminSecurityTab: () => <div data-testid="admin-security-tab">Segurana</div>,
}));

vi.mock("@/features/admin/components/AdminBillingTab", () => ({
  AdminBillingTab: () => <div data-testid="admin-billing-tab">Financeiro</div>,
}));

vi.mock("@/features/admin/components/AdminAuditTab", () => ({
  AdminAuditTab: () => <div data-testid="admin-audit-tab">Auditoria</div>,
}));

describe("AdminPage responsive contracts", () => {
  beforeEach(() => {
    state.controller = buildController();
    window.matchMedia = createMatchMedia(false);
  });

  it("altera o rótulo da aba principal entre mobile e desktop", async () => {
    window.matchMedia = createMatchMedia(true);
    render(<AdminPage />);

    expect(screen.getByRole("tab", { name: "Geral" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Visão Geral" })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("admin-overview-tab")).toBeInTheDocument());
  });

  it("dispara ações principais e troca de aba com contratos estáveis", async () => {
    const user = userEvent.setup();
    state.controller = buildController({ tab: "users" });

    render(<AdminPage />);

    await waitFor(() => expect(screen.getByTestId("admin-users-tab")).toBeInTheDocument());
    expect(screen.getByRole("tab", { name: "Visão Geral" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirmar senha admin" }));
    expect(getController().setStepUpDialogOpen).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("tab", { name: "Auditoria" }));
    expect(getController().setTab).toHaveBeenCalledWith("audit");
  });
});
