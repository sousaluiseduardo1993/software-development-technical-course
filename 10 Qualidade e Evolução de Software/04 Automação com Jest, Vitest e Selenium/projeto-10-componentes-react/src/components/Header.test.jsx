import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Header from "./Header";

describe("Header", () => {
  it("renderiza links de navegação apontando para as seções da página", () => {
    render(<Header />);

    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "href",
      "#inicio"
    );
    expect(
      screen.getByRole("link", { name: "Áreas de Atuação" })
    ).toHaveAttribute("href", "#areas");
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute(
      "href",
      "#sobre"
    );
    expect(
      screen.getByRole("link", { name: "Perguntas Frequentes" })
    ).toHaveAttribute("href", "#faq");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute(
      "href",
      "#contato"
    );
  });
});
