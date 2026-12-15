import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "@/features/account/pages/AccountPage";

function createBaseController() {
  return {
    account: {
      security: { sessions: [] },
    },
    loading: false,
    refreshing: false,
    error: "",
    sections: Array.from({ length: 7 }, (_, index) => ({ id: String(index + 1) })),
    profile: {},
    passwordForm: {},
    prefs: {},
    pendingEmail: "",
    deletePwd: "",
    profileStatus: {},
    emailStatus: {},
    prefStatus: {},
    planStatus: {},
    actionState: {
      profile: false,
      email: false,
      phone: false,
      password: false,
      sessions: false,
      closeAllSessions: false,
      closeSessionId: null,
      preferences: false,
      upgradePlan: false,
      cancelPlan: false,
      invoiceDownloadId: null,
      exportCsv: false,
      exportPdf: false,
      deleteAccount: false,
    },
    confirmDialog: {
      open: false,
      title: "",
      description: "Deseja continuar?",
      confirmText: "Confirmar",
      busy: false,
    },
    onProfileFieldChange: vi.fn(),
    onPasswordFormChange: vi.fn(),
    onToggleChannel: vi.fn(),
    onToggleCategory: vi.fn(),
    onFrequencyChange: vi.fn(),
    onSaveProfile: vi.fn((event?: { preventDefault?: () => void }) => event?.preventDefault?.()),
    onSendEmailChange: vi.fn(),
    onStartPhoneChange: vi.fn(),
    onChangePassword: vi.fn(),
    onRefreshSessions: vi.fn(),
    onCloseSession: vi.fn(),
    onCloseAllSessions: vi.fn(),
    onUpgradePlan: vi.fn(),
    onCancelPlan: vi.fn(),
    onDownloadInvoice: vi.fn(),
    onSavePrefs: vi.fn(),
    onExportCsv: vi.fn(),
    onExportPdf: vi.fn(),
    onDeleteAccount: vi.fn(),
    onConfirmDialogAction: vi.fn(),
    onCloseConfirmDialog: vi.fn(),
    setPendingEmail: vi.fn(),
    setDeletePwd: vi.fn(),
    notify: vi.fn(),
  };
}

type AccountController = ReturnType<typeof createBaseController>;

function createController(overrides: Partial<AccountController> = {}): AccountController {
  return {
    ...createBaseController(),
    ...overrides,
  };
}

const state = vi.hoisted<{ controller: AccountController | null }>(() => ({
  controller: null,
}));

function getController(): AccountController {
  if (!state.controller) {
    throw new Error("Controller de conta não inicializado.");
  }

  return state.controller;
}

vi.mock("@/features/account/hooks/useAccountPageController", () => ({
  useAccountPageController: () => state.controller,
}));

vi.mock("@/features/account/components/sections/ProfileSection", () => ({
  ProfileSection: () => <div data-testid="profile-section">Perfil</div>,
}));

vi.mock("@/features/account/components/sections/ContactAccessSection", () => ({
  ContactAccessSection: () => <div data-testid="contact-section">Contato</div>,
}));

vi.mock("@/features/account/components/sections/SecuritySection", () => ({
  SecuritySection: () => <div data-testid="security-section">Segurana</div>,
}));

vi.mock("@/features/account/components/sections/SessionsSection", () => ({
  SessionsSection: () => <div data-testid="sessions-section">Sessões</div>,
}));

vi.mock("@/features/account/components/sections/NotificationPrefsSection", () => ({
  NotificationPrefsSection: () => <div data-testid="notification-section">Notificações</div>,
}));

type PlanBillingSectionProps = {
  onUpdatePayment: () => void;
  onRemovePayment: () => void;
};

vi.mock("@/features/account/components/sections/PlanBillingSection", () => ({
  PlanBillingSection: ({ onUpdatePayment, onRemovePayment }: PlanBillingSectionProps) => (
    <div data-testid="plan-section">
      <button type="button" onClick={onUpdatePayment}>
        Atualizar pagamento
      </button>
      <button type="button" onClick={onRemovePayment}>
        Remover pagamento
      </button>
    </div>
  ),
}));

vi.mock("@/features/account/components/sections/PrivacyDataSection", () => ({
  PrivacyDataSection: () => <div data-testid="privacy-section">Privacidade</div>,
}));

describe("AccountPage critical contracts", () => {
  beforeEach(() => {
    state.controller = createController();
  });

  it("mantm confirmação padrão com copy em PT-BR e executa ação principal", async () => {
    const user = userEvent.setup();
    state.controller = createController({
      confirmDialog: {
        open: true,
        title: "",
        description: "Deseja continuar?",
        confirmText: "Confirmar",
        busy: false,
      },
    });
    render(<AccountPage />);
    const controller = getController();

    expect(screen.getByText("Configurações da conta")).toBeInTheDocument();
    expect(screen.getByText("Confirmação")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(controller.onConfirmDialogAction).toHaveBeenCalledTimes(1);
  });

  it("padroniza feedback de pagamento com mensagens acentuadas", async () => {
    const user = userEvent.setup();
    render(<AccountPage />);
    const controller = getController();

    await user.click(screen.getByRole("button", { name: "Atualizar pagamento" }));
    await user.click(screen.getByRole("button", { name: "Remover pagamento" }));

    expect(controller.notify).toHaveBeenNthCalledWith(
      1,
      "Atualização de cartão depende do backend de cobrança.",
      "info"
    );
    expect(controller.notify).toHaveBeenNthCalledWith(
      2,
      "Método de pagamento removido localmente.",
      "info"
    );
  });

  it("mantem o layout sem banners e envia erro por toast discreto", () => {
    state.controller = createController({
      loading: true,
      error: "Falha ao carregar dados da conta.",
    });

    render(<AccountPage />);

    const controller = getController();

    expect(screen.queryByText("Carregando conta...")).not.toBeInTheDocument();
    expect(screen.queryByText("Falha ao carregar dados da conta.")).not.toBeInTheDocument();
    expect(controller.notify).toHaveBeenCalledWith("Falha ao carregar dados da conta.", "error");
  });
});
