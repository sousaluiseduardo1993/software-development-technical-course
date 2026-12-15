import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AdminUsersTab } from "@/features/admin/components/AdminUsersTab";

function buildProps(overrides = {}) {
  return {
    inviteEmail: "",
    setInviteEmail: vi.fn(),
    onInviteAdmin: vi.fn((event) => event.preventDefault()),
    filters: {
      page: 1,
      limit: 25,
      term: "",
      role: "",
      planStatus: "",
      accountStatus: "",
      includeDeleted: false,
    },
    updateFilters: vi.fn(),
    users: [
      {
        id: 1,
        name: "Usuario Teste",
        email: "usuario@teste.local",
        role: "user",
        accountStatus: "active",
        planStatus: "trial",
        createdAt: "2026-01-01T10:00:00.000Z",
        raw: {
          id: 1,
        },
      },
    ],
    usersTotal: 1,
    selectedUserId: 1,
    setSelectedUserId: vi.fn(),
    selectedUser: {
      profile: {
        id: 1,
        name: "Usuario Teste",
        email: "usuario@teste.local",
        role: "user",
        accountStatus: "active",
        accountStatusReason: "",
        blockedAt: null,
        softDeletedAt: null,
        purgeAt: null,
        restoredAt: null,
        pendingEmail: null,
        phone: "",
        lang: "pt-BR",
        timezone: "America/Sao_Paulo",
        createdAt: "2026-01-01T10:00:00.000Z",
      },
      plan: {
        level: "free",
        cycle: "monthly",
        status: "trial",
        trialEndsAt: null,
      },
      paymentMask: "",
      totalPaidCents: 0,
      invoices: [],
      sessions: [],
      loginAudit: [],
      raw: {},
    },
    selectedRole: "user",
    selectedStatus: "active",
    selectedEmail: "usuario@teste.local",
    criticalReason: "Teste valido",
    setCriticalReason: vi.fn(),
    onToggleRole: vi.fn().mockResolvedValue(undefined),
    onToggleStatus: vi.fn().mockResolvedValue(undefined),
    onRevokeSessions: vi.fn().mockResolvedValue(undefined),
    onResetPassword: vi.fn().mockResolvedValue(undefined),
    onRestore: vi.fn().mockResolvedValue(undefined),
    onOpenDeleteDialog: vi.fn(),
    refreshing: false,
    currentUserId: 99,
    ...overrides,
  };
}

describe("AdminUsersTab critical confirmations", () => {
  it("exige confirmacao antes de alterar status do usuario", async () => {
    const user = userEvent.setup();
    const props = buildProps();

    render(<AdminUsersTab {...props} />);

    await user.click(screen.getByRole("button", { name: "Bloquear" }));

    expect(screen.getByText("Alterar status da conta")).toBeInTheDocument();
    expect(props.onToggleStatus).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Alterar status" }));

    await waitFor(() => {
      expect(props.onToggleStatus).toHaveBeenCalledTimes(1);
    });
  });
});
