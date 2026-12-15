import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Faq from "./Faq";

describe("Faq", () => {
  it("renderiza a seção e permite abrir uma resposta", async () => {
    const user = userEvent.setup();

    render(<Faq />);

    expect(
      screen.getByRole("heading", { name: "Perguntas Frequentes" })
    ).toBeInTheDocument();

    const pergunta = screen.getByRole("button", {
      name: "O escritório atende online?",
    });

    expect(pergunta).toBeInTheDocument();
    expect(
      screen.queryByText("Sim, atendemos clientes em todo o Brasil.")
    ).not.toBeInTheDocument();

    await user.click(pergunta);

    expect(
      screen.getByText("Sim, atendemos clientes em todo o Brasil.")
    ).toBeInTheDocument();
  });
});
