import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HydrationGoalModal } from "@/features/hydration/components/HydrationGoalModal";

describe("HydrationGoalModal accessibility and keyboard", () => {
  it("submits using keyboard Enter on the primary action", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());

    render(
      <HydrationGoalModal
        open
        goalValue={2000}
        refreshing={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        onGoalValueChange={vi.fn()}
      />
    );

    const saveButton = screen.getByRole("button", { name: "Salvar" });
    act(() => saveButton.focus());
    expect(saveButton).toHaveFocus();
    await user.keyboard("{Enter}");

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("keeps cancel action reachable and actionable by keyboard", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <HydrationGoalModal
        open
        goalValue={2000}
        refreshing={false}
        onClose={onClose}
        onSubmit={vi.fn()}
        onGoalValueChange={vi.fn()}
      />
    );

    const cancelButton = screen.getByRole("button", { name: "Cancelar" });
    act(() => cancelButton.focus());
    expect(cancelButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
