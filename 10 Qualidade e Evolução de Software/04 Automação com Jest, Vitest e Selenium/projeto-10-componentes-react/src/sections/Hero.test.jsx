import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Hero from "./Hero";

describe("Hero", () => {
  it("renderiza título, subtítulo e botão principal", () => {
    render(<Hero />);

    expect(
      screen.getByRole("heading", {
        name: "Defesa jurídica estratégica com ética e excelência",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Atuamos com compromisso, responsabilidade e foco na melhor solução para cada cliente."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Agendar Consulta" })
    ).toBeInTheDocument();
  });
});
