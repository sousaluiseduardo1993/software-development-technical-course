import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Areas from "./Areas";

describe("Areas", () => {
  it("renderiza a seção e as áreas existentes", () => {
    render(<Areas />);

    expect(
      screen.getByRole("heading", { name: "Áreas de Atuação" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Direito Civil" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Direito Trabalhista" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Direito Empresarial" })
    ).toBeInTheDocument();
  });
});
