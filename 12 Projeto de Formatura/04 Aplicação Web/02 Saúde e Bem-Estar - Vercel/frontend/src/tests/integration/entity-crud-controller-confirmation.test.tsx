import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useHabitsPageController } from "@/features/habits/hooks/useHabitsPageController";

const mocks = vi.hoisted(() => ({
  notify: vi.fn(),
  clearPendingCreate: vi.fn(),
  registerDeleteHandler: vi.fn(() => () => undefined),
  habitsService: {
    list: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
    remove: vi.fn().mockResolvedValue({}),
    bulkRemove: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock("@/shared/notifications/NotificationProvider", () => ({
  useNotify: () => ({ notify: mocks.notify }),
}));

vi.mock("@/shared/context/DashboardActionsContext", () => ({
  useDashboardActions: () => ({
    pendingCreateKey: "",
    clearPendingCreate: mocks.clearPendingCreate,
    registerDeleteHandler: mocks.registerDeleteHandler,
  }),
}));

vi.mock("@/features/habits/services/habitsService", () => ({
  habitsService: mocks.habitsService,
  normalizeHabits: <T,>(items: T) => items,
  buildHabitPayload: <T,>(form: T) => form,
}));

function buildWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useHabitsPageController destructive confirmations", () => {
  beforeEach(() => {
    mocks.notify.mockReset();
    mocks.clearPendingCreate.mockReset();
    mocks.registerDeleteHandler.mockClear();
    mocks.habitsService.list.mockResolvedValue([]);
    mocks.habitsService.remove.mockClear();
    mocks.habitsService.bulkRemove.mockClear();
  });

  it("abre confirmação para exclusão individual e remove após confirmar", async () => {
    const { result } = renderHook(() => useHabitsPageController(), {
      wrapper: buildWrapper(),
    });

    act(() => {
      result.current.onDeleteSingle({ id: 2, title: "Hábito B" });
    });

    expect(result.current.confirmDialog.open).toBe(true);
    expect(result.current.confirmDialog.title).toBe("Remover hábito");

    await act(async () => {
      await result.current.onConfirmDelete();
    });

    expect(mocks.habitsService.remove).toHaveBeenCalledWith(2, expect.any(Object));
    expect(result.current.confirmDialog.open).toBe(false);
  });

  it("abre confirmação para exclusão em lote e chama bulkRemove", async () => {
    const { result } = renderHook(() => useHabitsPageController(), {
      wrapper: buildWrapper(),
    });

    act(() => {
      result.current.setSelectedIds([1, 2]);
    });

    act(() => {
      result.current.openBulkDelete();
    });

    expect(result.current.confirmDialog.open).toBe(true);
    expect(result.current.confirmDialog.title).toBe("Remover hábitos");

    await act(async () => {
      await result.current.onConfirmDelete();
    });

    expect(mocks.habitsService.bulkRemove).toHaveBeenCalledWith([1, 2], expect.any(Object));
    expect(result.current.selectedIds).toEqual([]);
  });
});
