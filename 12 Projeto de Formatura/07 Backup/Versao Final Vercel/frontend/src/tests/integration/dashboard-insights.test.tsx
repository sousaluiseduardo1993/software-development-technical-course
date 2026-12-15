import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDashboardInsights } from "@/features/dashboard-shell/hooks/useDashboardInsights";

type AgendaItem = {
  id: string;
  title: string;
  date: string;
  time: string;
};

const mocks = vi.hoisted(() => ({
  getHydrationToday: vi.fn(),
  habitsList: vi.fn(),
  mealsList: vi.fn(),
  workoutsList: vi.fn(),
  agendaList: vi.fn(),
  habits: [{ id: "h1", active: true }] as Array<{ id: string; active: boolean }>,
  meals: [] as unknown[],
  workouts: [] as unknown[],
  agenda: [] as AgendaItem[],
}));

vi.mock("@/services/endpoints/dashboard/hydration", () => ({
  hydrationEndpoints: { getToday: mocks.getHydrationToday },
}));

vi.mock("@/services/endpoints/dashboard/habits", () => ({
  habitsEndpoints: {
    list: mocks.habitsList,
  },
}));

vi.mock("@/services/endpoints/dashboard/meals", () => ({
  mealsEndpoints: {
    list: mocks.mealsList,
  },
}));

vi.mock("@/services/endpoints/dashboard/workouts", () => ({
  workoutsEndpoints: {
    list: mocks.workoutsList,
  },
}));

vi.mock("@/services/endpoints/dashboard/agenda", () => ({
  agendaEndpoints: {
    list: mocks.agendaList,
  },
}));

function toDateKey(value: Date | number | string): string {
  const date = new Date(value);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

const FIXED_NOW = new Date(2026, 2, 20, 10, 0, 0);

function buildWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return Wrapper;
}

describe("useDashboardInsights", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(FIXED_NOW);

    const yesterday = new Date(FIXED_NOW);
    const tomorrow = new Date(FIXED_NOW);
    yesterday.setDate(FIXED_NOW.getDate() - 1);
    tomorrow.setDate(FIXED_NOW.getDate() + 1);

    mocks.habits = [{ id: "h1", active: true }];
    mocks.meals = [];
    mocks.workouts = [];
    mocks.getHydrationToday.mockResolvedValue({ goalMl: 2000, consumedMl: 700 });
    mocks.agenda = [
      { id: "past-day", title: "Ontem", date: toDateKey(yesterday), time: "09:00" },
      {
        id: "past-today",
        title: "Hoje cedo",
        date: toDateKey(FIXED_NOW),
        time: "08:00",
      },
      { id: "today-no-time", title: "Evento do dia", date: toDateKey(FIXED_NOW), time: "" },
      {
        id: "future-today",
        title: "Hoje à noite",
        date: toDateKey(FIXED_NOW),
        time: "12:00",
      },
      { id: "future-day", title: "Amanhã", date: toDateKey(tomorrow), time: "09:00" },
    ];

    mocks.habitsList.mockImplementation(() => Promise.resolve(mocks.habits));
    mocks.mealsList.mockImplementation(() => Promise.resolve(mocks.meals));
    mocks.workoutsList.mockImplementation(() => Promise.resolve(mocks.workouts));
    mocks.agendaList.mockImplementation(() => Promise.resolve(mocks.agenda));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("retorna apenas eventos futuros (ou do dia sem horário) em ordem crescente", async () => {
    const { result } = renderHook(() => useDashboardInsights(), { wrapper: buildWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const upcomingIds = result.current.upcomingEvents.map((entry) => entry.item.id);
    expect(upcomingIds).toEqual(["today-no-time", "future-today", "future-day"]);
    expect(upcomingIds).not.toContain("past-day");
    expect(upcomingIds).not.toContain("past-today");
  });

  it("inclui limites de hoje e exclui horário passado no mesmo dia", async () => {
    const tomorrow = new Date(FIXED_NOW);
    tomorrow.setDate(FIXED_NOW.getDate() + 1);

    mocks.agenda = [
      { id: "today-no-time", title: "Dia inteiro", date: toDateKey(FIXED_NOW), time: "" },
      {
        id: "today-next-minute",
        title: "No próximo minuto",
        date: toDateKey(FIXED_NOW),
        time: "10:01",
      },
      {
        id: "today-past-minute",
        title: "Um minuto atrás",
        date: toDateKey(FIXED_NOW),
        time: "09:59",
      },
      { id: "tomorrow-morning", title: "Amanhã cedo", date: toDateKey(tomorrow), time: "08:00" },
    ];

    const { result } = renderHook(() => useDashboardInsights(), { wrapper: buildWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const upcomingIds = result.current.upcomingEvents.map((entry) => entry.item.id);
    expect(upcomingIds).toEqual(["today-no-time", "today-next-minute", "tomorrow-morning"]);
    expect(upcomingIds).not.toContain("today-past-minute");
  });

  it("mantém percentual textual real de hidratação e progresso visual limitado em 100", async () => {
    mocks.getHydrationToday.mockResolvedValue({ goalMl: 2000, consumedMl: 2500 });

    const { result } = renderHook(() => useDashboardInsights(), { wrapper: buildWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.summary.hydrationPercentRaw).toBe(125);
    expect(result.current.summary.hydrationProgress).toBe(100);
    expect(result.current.summary.hydrationOverflowMl).toBe(500);
  });
});
