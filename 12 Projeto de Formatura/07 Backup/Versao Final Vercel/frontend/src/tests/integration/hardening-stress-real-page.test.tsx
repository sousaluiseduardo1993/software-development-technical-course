import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationsPage } from "@/features/notifications/pages/NotificationsPage";
import type { NotificationModel } from "@/types/models";

type StressScenario = "slow" | "error500" | "empty" | "large";

const scenarioState = vi.hoisted(() => ({
  active: "slow" as StressScenario,
}));

function makeNotification(index: number): NotificationModel {
  return {
    id: index + 1,
    title: `Notificacao ${index + 1}`,
    message: `Mensagem ${index + 1}`,
    category: index % 2 === 0 ? "agenda" : "treino",
    type: "info",
    sourceModule: "stress-test",
    sourceId: null,
    createdAt: "2026-01-01T10:00:00.000Z",
    read: index % 3 === 0,
    raw: null,
  };
}

const LARGE_LIST = Array.from({ length: 1200 }, (_, index) => makeNotification(index));

vi.mock("@/shared/notifications/NotificationProvider", () => ({
  useNotify: () => ({
    notify: vi.fn(),
  }),
}));

vi.mock("@/shared/hooks/useAsyncActionController", () => ({
  useAsyncActionController: () => ({
    run: async (callback: () => Promise<unknown>) => {
      try {
        const result = await callback();
        return { ok: true, result };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error || "unknown_error");
        return { ok: false, error: message };
      }
    },
    error: "",
    success: "",
  }),
}));

vi.mock("@/shared/hooks/useConfirmableAction", () => ({
  useConfirmableAction: () => ({
    dialog: {
      open: false,
      title: "",
      description: "",
      confirmText: "Confirmar",
    },
    busy: false,
    requestConfirm: vi.fn(),
    cancel: vi.fn(),
    confirm: async (callback: () => Promise<unknown>) => callback(),
  }),
}));

vi.mock("@/features/notifications/hooks/useNotificationsCenter", async () => {
  const React = await import("react");

  return {
    useNotificationsCenter: () => {
      const [slowReady, setSlowReady] = React.useState(() => scenarioState.active !== "slow");

      React.useEffect(() => {
        if (scenarioState.active !== "slow") {
          setSlowReady(true);
          return undefined;
        }

        setSlowReady(false);
        const timer = window.setTimeout(() => setSlowReady(true), 3100);
        return () => window.clearTimeout(timer);
      }, []);

      const commonApi = {
        onlyUnread: false,
        setOnlyUnread: vi.fn(),
        load: vi.fn(async () => undefined),
        markAsRead: vi.fn(async () => undefined),
        markAllRead: vi.fn(async () => undefined),
        clearRead: vi.fn(async () => undefined),
      };

      if (scenarioState.active === "error500") {
        return {
          ...commonApi,
          items: [],
          unreadCount: 0,
          loading: false,
          refreshing: false,
          error: "Erro 500 simulado",
        };
      }

      if (scenarioState.active === "empty") {
        return {
          ...commonApi,
          items: [],
          unreadCount: 0,
          loading: false,
          refreshing: false,
          error: "",
        };
      }

      if (scenarioState.active === "large") {
        return {
          ...commonApi,
          items: LARGE_LIST,
          unreadCount: LARGE_LIST.filter((item) => !item.read).length,
          loading: false,
          refreshing: false,
          error: "",
        };
      }

      if (!slowReady) {
        return {
          ...commonApi,
          items: [],
          unreadCount: 0,
          loading: true,
          refreshing: false,
          error: "",
        };
      }

      return {
        ...commonApi,
        items: [makeNotification(0), makeNotification(1), makeNotification(2)],
        unreadCount: 2,
        loading: false,
        refreshing: false,
        error: "",
      };
    },
  };
});

afterEach(() => {
  vi.useRealTimers();
});

describe("hardening stress resilience on async real page", () => {
  it("shows loading for slow API and recovers after >=3s", async () => {
    scenarioState.active = "slow";
    render(<NotificationsPage />);

    expect(screen.getByText(/Carregando/i)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText(/Carregando/i)).not.toBeInTheDocument(), {
      timeout: 7000,
    });
    expect(screen.getAllByText(/^Notificacao 1$/i).length).toBeGreaterThan(0);
  }, 10000);

  it("handles error 500 without UI break", async () => {
    scenarioState.active = "error500";
    render(<NotificationsPage />);

    const matches = await screen.findAllByText("Erro 500 simulado");
    expect(matches.length).toBeGreaterThan(0);
  });

  it("renders empty state for empty list", async () => {
    scenarioState.active = "empty";
    render(<NotificationsPage />);

    await waitFor(() =>
      expect(
        screen.getByText(/Nenhuma notifica.* encontrada para o filtro selecionado\./i)
      ).toBeInTheDocument()
    );
    expect(screen.getByText(/Nenhuma notifica.* para exibir na timeline\./i)).toBeInTheDocument();
  });

  it(
    "supports large list payload with stable UI",
    async () => {
      scenarioState.active = "large";
      render(<NotificationsPage />);

      await waitFor(() => expect(screen.getByText(/800 notifica..es n.o lidas/i)).toBeInTheDocument(), {
        timeout: 12000,
      });
      expect(screen.getByRole("region", { name: /Notifica..es/i })).toBeInTheDocument();
      expect(screen.getAllByText(/^Notificacao 1$/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/800 notifica..es n.o lidas/i)).toBeInTheDocument();
    },
    15000
  );
});
