import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AppButton, AppInput, PageShell } from "@/shared/components";

describe("a11y critical focus and role contracts", () => {
  it("keeps focus-visible style contract in theme layers", () => {
    const files = [
      "src/theme/componentOverrides.utils.ts",
      "src/theme/createGlobalStyles.ts",
    ];

    for (const relativePath of files) {
      const absolutePath = path.resolve(process.cwd(), relativePath);
      const source = fs.readFileSync(absolutePath, "utf8");
      expect(source).toMatch(/focus-visible|Mui-focusVisible/);
    }
  });

  it("supports keyboard navigation with semantic roles", async () => {
    const user = userEvent.setup();

    render(
      <PageShell ariaLabel="A11y stress shell">
        <AppInput label="Campo de acesso" value="" onChange={() => undefined} />
        <AppButton action="primary">Continuar</AppButton>
      </PageShell>
    );

    const input = screen.getByRole("textbox", { name: "Campo de acesso" });
    const submit = screen.getByRole("button", { name: "Continuar" });

    await user.tab();
    expect(input).toHaveFocus();

    await user.tab();
    expect(submit).toHaveFocus();
  });
});
