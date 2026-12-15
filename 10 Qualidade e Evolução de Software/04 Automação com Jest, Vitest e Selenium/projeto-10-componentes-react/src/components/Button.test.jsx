import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Button from "./Button";

describe("Button", () => {
  it("renderiza o botão com o texto informado", () => {
    render(<Button text="Agendar Consulta" />);

    expect(
      screen.getByRole("button", { name: "Agendar Consulta" })
    ).toBeInTheDocument();
  });
});
