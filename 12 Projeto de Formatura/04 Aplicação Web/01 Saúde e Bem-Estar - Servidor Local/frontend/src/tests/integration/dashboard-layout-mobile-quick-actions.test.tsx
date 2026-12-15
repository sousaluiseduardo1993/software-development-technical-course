import type { PropsWithChildren } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardLayoutPage } from "@/features/dashboard-shell/pages/DashboardLayoutPage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestCreate: vi.fn(),
  runDeleteForKey: vi.fn(),
  notify: vi.fn(),
  logout: vi.fn(),
  toggleMode: vi.fn(),
  runtimeConfig: {
    mobileQuickActionsCardEnabled: true,
  },
  user: {
    id: "u1",
    role: "user",
    name: "Luis",
  },
}));

const originalMatchMedia = window.matchMedia;

function installMatchMedia({ width, height }: { width: number; height: number }) {
  window.matchMedia = vi.fn().mockImplementation((query: string): MediaQueryList => {
    const parts = String(query)
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    const matches = parts.some((part) => {
      const maxWidthMatch = part.match(/max-width\s*:\s*([0-9.]+)px/i);
      const maxHeightMatch = part.match(/max-height\s*:\s*([0-9.]+)px/i);

      const widthOk = maxWidthMatch ? width <= Number(maxWidthMatch[1]) : true;
      const heightOk = maxHeightMatch ? height <= Number(maxHeightMatch[1]) : true;

      return widthOk && heightOk;
    });

    return {
      media: query,
      matches,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    } as MediaQueryList;
  });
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
    user: mocks.user,
    logout: mocks.logout,
  }),
}));

vi.mock("@/shared/notifications/NotificationProvider", () => ({
  useNotify: () => ({
    notify: mocks.notify,
  }),
}));

vi.mock("@/shared/theme/AppThemeProvider", () => ({
  useColorMode: () => ({
    mode: "light",
    toggleMode: mocks.toggleMode,
  }),
  getAppTokens: () => ({
    responsive: {
      dashboardNavDown: "md",
    },
  }),
}));

vi.mock("@/services/config/runtime", () => ({
  getRuntimeConfig: () => mocks.runtimeConfig,
}));

vi.mock("@/shared/navigation/routePreloader", () => ({
  preloadDashboardRoutes: () => Promise.resolve(),
}));

vi.mock("@/shared/providers/DashboardDateProvider", () => ({
  DashboardDateProvider: ({ children }: PropsWithChildren) => children,
}));

vi.mock("@/shared/context/DashboardActionsContext", () => ({
  DashboardActionsProvider: ({ children }: PropsWithChildren) => children,
  useDashboardActions: () => ({
    requestCreate: mocks.requestCreate,
    runDeleteForKey: mocks.runDeleteForKey,
  }),
}));

vi.mock("@/features/dashboard-shell/components/DashboardSidebarNav", () => ({
  DashboardSidebarNav: () => <div data-testid="mock-sidebar-nav" />,
}));

vi.mock("@/features/dashboard-shell/components/DashboardHeader", () => ({
  DashboardHeader: () => <div data-testid="mock-header" />,
}));

vi.mock("@/features/dashboard-shell/components/DashboardFooter", () => ({
  DashboardFooter: () => <div data-testid="mock-footer" />,
}));

vi.mock("@/features/dashboard-shell/components/DashboardQuickActionsCard", () => ({
  DashboardQuickActionsCard: ({ collapsibleOnTinyScreens }: { collapsibleOnTinyScreens: boolean }) => (
    <div data-testid="mock-quick-actions-card" data-collapsible={String(collapsibleOnTinyScreens)} />
  ),
}));

vi.mock("@/features/dashboard-shell/components/DashboardSpeedDialActions", () => ({
  DashboardSpeedDialActions: () => <div data-testid="mock-speed-dial" />,
}));

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("DashboardLayoutPage mobile quick-actions orchestration", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.requestCreate.mockReset();
    mocks.runDeleteForKey.mockReset();
    mocks.notify.mockReset();
    mocks.logout.mockReset();
    mocks.toggleMode.mockReset();

    mocks.user = {
      id: "u1",
      role: "user",
      name: "Luis",
    };

    mocks.runtimeConfig = {
      mobileQuickActionsCardEnabled: true,
    };
  });

  it("renders mobile quick actions card below content and hides SpeedDial when flag is enabled", () => {
    installMatchMedia({ width: 390, height: 844 });

    render(
      <MemoryRouter initialEntries={["/app/inicio"]}>
        <DashboardLayoutPage />
      </MemoryRouter>
    );

    expect(screen.getByTestId("mock-quick-actions-card")).toBeInTheDocument();
    expect(screen.getByTestId("mock-quick-actions-card")).toHaveAttribute("data-collapsible", "true");
    expect(screen.queryByTestId("mock-speed-dial")).not.toBeInTheDocument();

    const aside = screen.getByRole("complementary", { name: "Painel lateral" });
    expect(aside).toHaveClass("dashboard-aside--mobile");
    expect(document.querySelector(".dashboard-shell")).not.toBeNull();
  });

  it("keeps SpeedDial path active on mobile when feature flag is disabled", () => {
    installMatchMedia({ width: 390, height: 844 });
    mocks.runtimeConfig = {
      mobileQuickActionsCardEnabled: false,
    };

    render(
      <MemoryRouter initialEntries={["/app/habitos"]}>
        <DashboardLayoutPage />
      </MemoryRouter>
    );

    expect(screen.getByTestId("mock-quick-actions-card")).toBeInTheDocument();
    expect(screen.getByTestId("mock-quick-actions-card")).toHaveAttribute("data-collapsible", "false");
    expect(screen.getByTestId("mock-speed-dial")).toBeInTheDocument();

    const aside = screen.getByRole("complementary", { name: "Painel lateral" });
    expect(aside).not.toHaveClass("dashboard-aside--mobile");
    expect(document.querySelector(".dashboard-shell")).not.toBeNull();
  });

  it("keeps quick actions hidden for admin routes/users", () => {
    installMatchMedia({ width: 390, height: 844 });
    mocks.user = {
      id: "a1",
      role: "admin",
      name: "Admin",
    };

    render(
      <MemoryRouter initialEntries={["/app/admin"]}>
        <DashboardLayoutPage />
      </MemoryRouter>
    );

    expect(screen.queryByTestId("mock-quick-actions-card")).not.toBeInTheDocument();
    expect(screen.queryByTestId("mock-speed-dial")).not.toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Painel lateral" })).not.toBeInTheDocument();
  });
});
