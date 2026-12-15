import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FaqItem from "./FaqItem";

describe("FaqItem", () => {
  it("mostra e esconde a resposta conforme o clique do usuário", async () => {
    const user = userEvent.setup();

    render(
      <FaqItem
        pergunta="Como agendar uma consulta?"
        resposta="Entre em contato pelo formulário para solicitar atendimento."
      />
    );

    const pergunta = screen.getByRole("button", {
      name: "Como agendar uma consulta?",
    });

    expect(pergunta).toBeInTheDocument();
    expect(
      screen.queryByText(
        "Entre em contato pelo formulário para solicitar atendimento."
      )
    ).not.toBeInTheDocument();

    await user.click(pergunta);

    expect(
      screen.getByText(
        "Entre em contato pelo formulário para solicitar atendimento."
      )
    ).toBeInTheDocument();

    await user.click(pergunta);

    expect(
      screen.queryByText(
        "Entre em contato pelo formulário para solicitar atendimento."
      )
    ).not.toBeInTheDocument();
  });
});
