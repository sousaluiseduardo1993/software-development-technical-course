import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAccountPageController } from "@/features/account/hooks/useAccountPageController";

const mocks = vi.hoisted(() => {
  const updateProfile = vi.fn().mockResolvedValue(undefined);

  return {
    navigate: vi.fn(),
    logout: vi.fn(),
    notify: vi.fn(),
    exportCsv: vi.fn().mockResolvedValue(undefined),
    exportPdf: vi.fn().mockResolvedValue(undefined),
    updateProfile,
    settings: {
      account: buildAccount("Nome servidor", "11 99999-0000", "pendente@dominio.com", true),
      loading: false,
      refreshing: false,
      error: "",
      updateProfile,
      updateEmail: vi.fn().mockResolvedValue(undefined),
      updatePassword: vi.fn().mockResolvedValue(undefined),
      updateNotificationPrefs: vi.fn().mockResolvedValue(undefined),
      upgradePlan: vi.fn().mockResolvedValue(undefined),
      cancelPlan: vi.fn().mockResolvedValue(undefined),
      loadSessions: vi.fn().mockResolvedValue(undefined),
      closeSession: vi.fn().mockResolvedValue(undefined),
      closeAllSessions: vi.fn().mockResolvedValue(undefined),
      deleteAccount: vi.fn().mockResolvedValue(undefined),
      downloadInvoice: vi.fn().mockResolvedValue(undefined),
    },
  };
});

function buildAccount(name: string, phone: string, pendingEmail: string, emailChannel: boolean) {
  return {
    profile: {
      name,
      email: "usuario@dominio.com",
      phone,
      lang: "pt-BR",
      timezone: "America/Sao_Paulo",
    },
    notifications: {
      channels: {
        push: true,
        email: emailChannel,
        sms: false,
      },
      categories: {
        habits: true,
        meals: true,
        workouts: true,
        agenda: true,
        billing: true,
        product: true,
      },
      frequency: "instant",
    },
    security: {
      pendingEmail,
      sessions: [],
      loginAudit: [],
    },
    plan: {
      tier: "free",
      cycle: "monthly",
      status: "active",
      trialEndsAt: null,
      quota: {},
      usage: {},
    },
    billing: {
      paymentMethod: null,
      invoices: [],
    },
    raw: {},
  };
}

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => ({
    logout: mocks.logout,
  }),
}));

vi.mock("@/shared/notifications/NotificationProvider", () => ({
  useNotify: () => ({
    notify: mocks.notify,
  }),
}));

vi.mock("@/shared/hooks/useExportReports", () => ({
  useExportReports: () => ({
    exportCsv: mocks.exportCsv,
    exportPdf: mocks.exportPdf,
  }),
}));

vi.mock("@/features/account/hooks/useAccountSettings", () => ({
  useAccountSettings: () => mocks.settings,
}));

vi.mock("@/shared/hooks/useConfirmableAction", () => ({
  useConfirmableAction: () => ({
    dialog: {
      open: false,
      title: "",
      description: "",
      confirmText: "Confirmar",
      busy: false,
    },
    requestConfirm: vi.fn(),
    confirm: vi.fn(async () => ({ ok: true, result: null })),
    cancel: vi.fn(),
  }),
}));

describe("useAccountPageController dirty-state sync", () => {
  beforeEach(() => {
    mocks.notify.mockReset();
    mocks.updateProfile.mockClear();
    mocks.settings.account = buildAccount(
      "Nome servidor",
      "11 99999-0000",
      "pendente@dominio.com",
      true
    );
  });

  it("preserves local edits when account query is refreshed", () => {
    const { result, rerender } = renderHook(() => useAccountPageController());

    act(() => {
      result.current.onProfileFieldChange("name", "Nome local");
      result.current.setPendingEmail("local@dominio.com");
      result.current.onToggleChannel("email", false);
    });

    act(() => {
      mocks.settings.account = buildAccount(
        "Nome atualizado no servidor",
        "11 98888-0000",
        "servidor@dominio.com",
        true
      );
    });
    rerender();

    expect(result.current.profile.name).toBe("Nome local");
    expect(result.current.pendingEmail).toBe("local@dominio.com");
    expect(result.current.prefs.channels.email).toBe(false);
  });

  it("re-enables snapshot sync after profile save succeeds", async () => {
    const { result, rerender } = renderHook(() => useAccountPageController());

    act(() => {
      result.current.onProfileFieldChange("name", "Nome local");
    });

    await act(async () => {
      await result.current.onSaveProfile({ preventDefault: () => undefined });
    });

    expect(mocks.updateProfile).toHaveBeenCalledTimes(1);

    act(() => {
      mocks.settings.account = buildAccount(
        "Nome canônico servidor",
        "11 97777-0000",
        "servidor@dominio.com",
        true
      );
    });
    rerender();

    expect(result.current.profile.name).toBe("Nome canônico servidor");
  });
});
