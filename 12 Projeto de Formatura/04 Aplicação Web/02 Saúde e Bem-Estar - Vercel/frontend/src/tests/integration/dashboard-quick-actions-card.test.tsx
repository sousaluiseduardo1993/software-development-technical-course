import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DashboardQuickActionsCard } from "@/features/dashboard-shell/components/DashboardQuickActionsCard";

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

function requireById(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Elemento não encontrado: ${id}`);
  }

  return element;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("DashboardQuickActionsCard", () => {
  it("shows all actions expanded on regular mobile screens", async () => {
    installMatchMedia({ width: 390, height: 844 });

    const onQuickAdd = vi.fn();
    const onQuickDelete = vi.fn();
    const user = userEvent.setup();

    render(
      <DashboardQuickActionsCard
        onQuickAdd={onQuickAdd}
        onQuickDelete={onQuickDelete}
        collapsibleOnTinyScreens
      />
    );

    expect(screen.queryByRole("button", { name: /expandir/i })).not.toBeInTheDocument();

    await user.click(requireById("quickAddHabit"));
    await user.click(requireById("quickAddMeal"));
    await user.click(requireById("quickAddWorkout"));
    await user.click(requireById("quickAddAgenda"));
    await user.click(requireById("quickDeleteSelected"));

    expect(onQuickAdd).toHaveBeenNthCalledWith(1, "habits");
    expect(onQuickAdd).toHaveBeenNthCalledWith(2, "meals");
    expect(onQuickAdd).toHaveBeenNthCalledWith(3, "workouts");
    expect(onQuickAdd).toHaveBeenNthCalledWith(4, "agenda");
    expect(onQuickDelete).toHaveBeenCalledTimes(1);

    expect(document.getElementById("quickAddHabit")).toBeInTheDocument();
    expect(document.getElementById("quickAddMeal")).toBeInTheDocument();
    expect(document.getElementById("quickAddWorkout")).toBeInTheDocument();
    expect(document.getElementById("quickAddAgenda")).toBeInTheDocument();
    expect(document.getElementById("quickDeleteSelected")).toBeInTheDocument();
  });

  it("starts collapsed on tiny screens and toggles accessibly", async () => {
    installMatchMedia({ width: 360, height: 640 });

    const user = userEvent.setup();

    render(
      <DashboardQuickActionsCard
        onQuickAdd={() => undefined}
        onQuickDelete={() => undefined}
        collapsibleOnTinyScreens
      />
    );

    const toggle = screen.getByRole("button", { name: /expandir a..es r.pidas/i });
    expect(toggle).toHaveAttribute("id", "quickActionsToggle");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("quickAddHabit")).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.getElementById("quickAddHabit")).toBeInTheDocument();

    await user.keyboard("[Enter]");

    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
