import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renderiza Header, Hero, Areas e Sobre corretamente", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Luis Eduardo Advocacia" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Defesa jurídica estratégica com ética e excelência",
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Áreas de Atuação" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sobre o Escritório" })
    ).toBeInTheDocument();
  });
});
