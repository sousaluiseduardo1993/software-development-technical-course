import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CardArea from "./CardArea";

describe("CardArea", () => {
  it("renderiza título e descrição visíveis ao usuário", () => {
    render(
      <CardArea
        titulo="Direito Civil"
        descricao="Atuação em contratos, indenizações e responsabilidade civil."
      />
    );

    expect(
      screen.getByRole("heading", { name: "Direito Civil" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Atuação em contratos, indenizações e responsabilidade civil."
      )
    ).toBeInTheDocument();
  });
});
