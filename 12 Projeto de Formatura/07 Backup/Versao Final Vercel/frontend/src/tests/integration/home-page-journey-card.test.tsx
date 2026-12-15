import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { formatMl } from "@/shared/utils/format";
import { HomePage } from "@/features/dashboard-shell/pages/HomePage";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  requestCreate: vi.fn(),
  dashboardInsights: vi.fn(),
  hydrationTracker: vi.fn(),
  addWater: vi.fn(),
  removeWater: vi.fn(),
  notify: vi.fn(),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => ({
    user: { name: "Carla Souza" },
  }),
}));

vi.mock("@/shared/context/DashboardActionsContext", () => ({
  useDashboardActions: () => ({
    requestCreate: mocks.requestCreate,
  }),
}));

vi.mock("@/features/dashboard-shell/hooks/useDashboardInsights", () => ({
  useDashboardInsights: () => mocks.dashboardInsights(),
}));

vi.mock("@/shared/hooks/useHydrationTracker", () => ({
  useHydrationTracker: () => mocks.hydrationTracker(),
}));

vi.mock("@/shared/notifications/NotificationProvider", () => ({
  useNotify: () => ({
    notify: mocks.notify,
  }),
}));

describe("HomePage journey card integration", () => {
  beforeEach(() => {
    mocks.navigate.mockReset();
    mocks.requestCreate.mockReset();
    mocks.dashboardInsights.mockReset();
    mocks.hydrationTracker.mockReset();
    mocks.addWater.mockReset();
    mocks.removeWater.mockReset();
    mocks.notify.mockReset();

    mocks.addWater.mockResolvedValue({});
    mocks.removeWater.mockResolvedValue({});

    mocks.dashboardInsights.mockReturnValue({
      loading: false,
      refreshing: false,
      error: "",
      summary: {
        habitsActive: 4,
        hydrationConsumed: 1200,
        hydrationGoal: 2000,
        hydrationProgress: 60,
        hydrationPercentRaw: 60,
        mealsToday: 3,
        workoutsToday: 2,
        eventsToday: 1,
      },
      upcomingEvents: [],
      activityTimeline: [],
    });

    mocks.hydrationTracker.mockReturnValue({
      refreshing: false,
      addWater: mocks.addWater,
      removeWater: mocks.removeWater,
    });
  });

  it("renders jornada card with quick hydration actions", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const journeyRegion = screen.getByRole("region", { name: "Jornada de Hoje" });
    const journeyScope = within(journeyRegion);

    expect(journeyScope.getByText("Jornada de Hoje")).toBeInTheDocument();
    expect(screen.queryByText("Seu ritmo de hoje")).not.toBeInTheDocument();
    expect(screen.queryByText("Resumo diario")).not.toBeInTheDocument();

    expect(journeyScope.getByRole("button", { name: /^\+\s/i })).toBeInTheDocument();
    expect(journeyScope.getByRole("button", { name: /^-\s/i })).toBeInTheDocument();
    expect(journeyScope.getByText("250 ml por toque")).toBeInTheDocument();

    expect(journeyScope.getByText(/ativos/i)).toBeInTheDocument();
    expect(journeyScope.getByText(/hidrata/i)).toBeInTheDocument();
    expect(journeyScope.getByText(formatMl(1200, 2000))).toBeInTheDocument();
    expect(journeyScope.getByText("Progresso real: 60%")).toBeInTheDocument();
    expect(journeyScope.getByText(/refei/i)).toBeInTheDocument();
    expect(journeyScope.getByText(/trein/i)).toBeInTheDocument();
    expect(journeyScope.getByText(/eventos/i)).toBeInTheDocument();
    expect(journeyScope.getAllByText(/hidrata/i)).toHaveLength(1);

    const liveRegions = journeyRegion.querySelectorAll('[aria-live="polite"]');
    expect(liveRegions.length).toBe(2);
  });

  it("triggers add water with fixed step of 250 ml", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: /^\+\s/i }));

    expect(mocks.addWater).toHaveBeenCalledWith(250);
    await waitFor(() => {
      expect(mocks.notify).toHaveBeenCalledWith(expect.stringMatching(/Hidrata/i), "success");
    });
  });

  it("disables remove water when consumed ml is zero", () => {
    mocks.dashboardInsights.mockReturnValue({
      loading: false,
      refreshing: false,
      error: "",
      summary: {
        habitsActive: 2,
        hydrationConsumed: 0,
        hydrationGoal: 2000,
        hydrationProgress: 0,
        hydrationPercentRaw: 0,
        mealsToday: 1,
        workoutsToday: 0,
        eventsToday: 0,
      },
      upcomingEvents: [],
      activityTimeline: [],
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /^-\s/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^\+\s/i })).toBeEnabled();
  });

  it("disables both quick actions while hydration request is pending", () => {
    mocks.hydrationTracker.mockReturnValue({
      refreshing: true,
      addWater: mocks.addWater,
      removeWater: mocks.removeWater,
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /^\+\s/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /^-\s/i })).toBeDisabled();
  });

  it("shows the dashboard loading state before rendering its data", () => {
    mocks.dashboardInsights.mockReturnValue({
      ...mocks.dashboardInsights(),
      loading: true,
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByRole("status")).toHaveTextContent("Carregando seu painel");
    expect(screen.queryByRole("region", { name: "Jornada de Hoje" })).not.toBeInTheDocument();
  });

  it("keeps partial dashboard content visible with an explicit error state", () => {
    mocks.dashboardInsights.mockReturnValue({
      ...mocks.dashboardInsights(),
      error: "Agenda indisponível.",
    });

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    expect(screen.getByText("Alguns dados do painel não puderam ser carregados")).toBeInTheDocument();
    expect(screen.getByText("Agenda indisponível.")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Jornada de Hoje" })).toBeInTheDocument();
  });
});

