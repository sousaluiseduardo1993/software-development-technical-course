import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Sobre from "./Sobre";

describe("Sobre", () => {
  it("renderiza a seção com os textos corretos", () => {
    render(<Sobre />);

    expect(
      screen.getByRole("heading", { name: "Sobre o Escritório" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/atua com excelência e compromisso/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Nossa atuação é pautada na ética/i)
    ).toBeInTheDocument();
    expect(screen.getByText("+10 anos")).toBeInTheDocument();
    expect(screen.getByText("de experiência jurídica")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Atendimento" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Personalizado e estratégico")
    ).toBeInTheDocument();
  });
});
