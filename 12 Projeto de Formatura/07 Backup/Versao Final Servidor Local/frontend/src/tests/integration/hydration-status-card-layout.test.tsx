import fs from "node:fs";
import path from "node:path";
import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HydrationStatusCard } from "@/features/hydration/components/HydrationStatusCard";

type HydrationStatusCardProps = ComponentProps<typeof HydrationStatusCard>;

const PROJECT_ROOT = process.cwd();

function buildBaseProps(): HydrationStatusCardProps {
  return {
    consumedMl: 1250,
    goalMl: 2000,
    percentRaw: 63,
    progressPercent: 63,
    overflowMl: 0,
    stepMl: 250,
    loading: false,
    refreshing: false,
    error: "",
    onAddWater: vi.fn(),
    onRemoveWater: vi.fn(),
    onStepChange: vi.fn(),
    onOpenGoal: vi.fn(),
  };
}

function renderCard(overrides: Partial<HydrationStatusCardProps> = {}) {
  const props = {
    ...buildBaseProps(),
    ...overrides,
  };

  return render(<HydrationStatusCard {...props} />);
}

describe("HydrationStatusCard layout contract", () => {
  it("renders stable values without duplicated ring text leakage", () => {
    renderCard();

    expect(screen.getByText("1.250/2.000 ml - 63% da meta")).toBeInTheDocument();
    expect(screen.getAllByText("Meta: 2.000 ml")).toHaveLength(1);
    expect(document.querySelectorAll("#hydrationConsumedValue")).toHaveLength(1);
    expect(document.querySelectorAll("#hydrationPercentValue")).toHaveLength(1);
  });

  it("keeps ring layers in a single container to prevent overlap regressions", () => {
    renderCard();

    const ring = screen.getByRole("img", {
      name: /Consumo 1\.250 ml de 2\.000 ml\. 63% da meta\./,
    });
    const center = screen.getByTestId("hydration-ring-center");
    const layers = ring.querySelectorAll<HTMLElement>(".MuiCircularProgress-root");

    expect(center).toBeInTheDocument();
    expect(ring).toContainElement(center);
    expect(layers).toHaveLength(2);
    for (const layer of layers) {
      expect(layer).toHaveAttribute("aria-hidden", "true");
      expect(ring).toContainElement(layer);
    }
  });

  it("keeps desktop proportional layout contract for grid, rail and symmetric buttons", () => {
    renderCard();

    const layout = screen.getByTestId("hydration-layout-grid");
    const rail = screen.getByTestId("hydration-actions-rail");
    const actionButtons = screen.getByTestId("hydration-action-buttons");
    const stepSelector = screen.getByRole("group", { name: "Selecionar passo de água" });
    const addWater = screen.getByRole("button", { name: /^\+\s*água$/i });
    const removeWater = screen.getByRole("button", { name: /^-\s*água$/i });

    expect(layout).toContainElement(rail);
    expect(rail).toContainElement(stepSelector);
    expect(rail).toContainElement(actionButtons);
    expect(actionButtons).toContainElement(addWater);
    expect(actionButtons).toContainElement(removeWater);

    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/features/hydration/components/HydrationStatusCard.tsx"),
      "utf8"
    );

    expect(source).toContain('gridTemplateColumns: "minmax(280px, 0.42fr) minmax(380px, 0.58fr)"');
    expect(source).toContain(
      "repeat(2, minmax(var(--dash-hydration-desktop-button-min-width, 170px), 1fr))"
    );
    expect(source).toContain('maxWidth: "100%"');
    expect(source.includes("dash-hydration-card-max-width")).toBe(false);
    expect(source).toContain("const HydrationInfoColumn = styled(AppStack)");
    expect(source).toContain('alignItems: "center"');
    expect(source).toContain('textAlign: "center"');
    expect(source).toContain("const HydrationDisplay = styled(AppBox)");
    expect(source).toContain('justifyContent: "center"');
  });

  it("shows overflow feedback when consumed is above goal", () => {
    renderCard({
      consumedMl: 2500,
      percentRaw: 125,
      progressPercent: 100,
      overflowMl: 500,
    });

    expect(screen.getByText("Acima da meta: +500 ml")).toBeInTheDocument();
    expect(screen.getByText("2.500/2.000 ml - 125% da meta")).toBeInTheDocument();
  });

  it("disables remove action when consumed is zero", () => {
    renderCard({
      consumedMl: 0,
      percentRaw: 0,
      progressPercent: 0,
      overflowMl: 0,
    });

    expect(screen.getByRole("button", { name: /^-\s*água$/i })).toBeDisabled();
  });
});
