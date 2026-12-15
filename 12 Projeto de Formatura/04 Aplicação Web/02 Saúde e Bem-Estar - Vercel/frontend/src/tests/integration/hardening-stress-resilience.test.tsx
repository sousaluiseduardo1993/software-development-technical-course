import { act, render, screen, waitFor } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmptyState, ErrorState, LoadingState } from "@/shared/components";
import { useAsyncActionController } from "@/shared/hooks/useAsyncActionController";

type StressScenario = "slow" | "error500" | "empty" | "large";

function StressHarness({ scenario }: { scenario: StressScenario }) {
  const { busy, error, success, run } = useAsyncActionController();
  const [items, setItems] = useState<number[]>([]);

  useEffect(() => {
    let active = true;

    void run(
      async () => {
        if (scenario === "slow") {
          await new Promise((resolve) => setTimeout(resolve, 3100));
          return [1, 2, 3];
        }

        if (scenario === "error500") {
          throw new Error("Erro 500 simulado");
        }

        if (scenario === "empty") {
          return [];
        }

        return Array.from({ length: 1200 }, (_, index) => index + 1);
      },
      {
        successMessage: "Operacao concluida",
        silentSuccessToast: true,
        silentErrorToast: true,
      }
    ).then((result) => {
      if (!active || !result.ok) return;
      setItems(Array.isArray(result.result) ? result.result : []);
    });

    return () => {
      active = false;
    };
  }, [run, scenario]);

  if (busy) {
    return <LoadingState label="Carregando stress..." />;
  }

  if (error) {
    return <ErrorState title="Falha em stress" description={error} />;
  }

  if (!items.length) {
    return <EmptyState title="Lista vazia em stress" description="Sem itens para exibir." />;
  }

  return (
    <>
      {success ? <ErrorState title="Stress concluido" description={success} intent="success" severity="success" /> : null}
      <p role="status">Total {items.length}</p>
    </>
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe("hardening stress resilience", () => {
  it("shows loading on slow API and recovers after 3s", async () => {
    vi.useFakeTimers();
    render(<StressHarness scenario="slow" />);

    expect(screen.getByText("Carregando stress...")).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3200);
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText("Total 3")).toBeInTheDocument();
  });

  it("handles simulated 500 errors without UI break", async () => {
    render(<StressHarness scenario="error500" />);

    await waitFor(() => expect(screen.getByText("Falha em stress")).toBeInTheDocument());
    expect(screen.getByText("Erro 500 simulado")).toBeInTheDocument();
  });

  it("renders empty state for empty list scenario", async () => {
    render(<StressHarness scenario="empty" />);

    await waitFor(() => expect(screen.getByText("Lista vazia em stress")).toBeInTheDocument());
  });

  it("supports large lists without breaking completion state", async () => {
    render(<StressHarness scenario="large" />);

    await waitFor(() => expect(screen.getByText("Total 1200")).toBeInTheDocument());
    expect(screen.getByText("Stress concluido")).toBeInTheDocument();
  });
});
