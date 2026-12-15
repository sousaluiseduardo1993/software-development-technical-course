import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App integration", () => {
  it("mantém os links da navegação conectados às seções da página", () => {
    render(<App />);

    const links = [
      screen.getByRole("link", { name: "Início" }),
      screen.getByRole("link", { name: "Áreas de Atuação" }),
      screen.getByRole("link", { name: "Sobre" }),
      screen.getByRole("link", { name: "Perguntas Frequentes" }),
      screen.getByRole("link", { name: "Contato" }),
    ];

    links.forEach((link) => {
      const destino = link.getAttribute("href");

      expect(destino).toMatch(/^#/);
      expect(document.querySelector(destino)).toBeInTheDocument();
    });
  });

  it("renderiza os elementos principais e completa o fluxo do formulário", async () => {
    const user = userEvent.setup();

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
    expect(
      screen.getByRole("heading", { name: "Perguntas Frequentes" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Contato" })
    ).toBeInTheDocument();

    const perguntaFaq = screen.getByRole("button", {
      name: "O escritório atende online?",
    });

    expect(
      screen.queryByText("Sim, atendemos clientes em todo o Brasil.")
    ).not.toBeInTheDocument();

    await user.click(perguntaFaq);

    expect(
      screen.getByText("Sim, atendemos clientes em todo o Brasil.")
    ).toBeInTheDocument();

    const nome = screen.getByLabelText("Nome");
    const email = screen.getByLabelText("Email");
    const mensagem = screen.getByLabelText("Mensagem");

    await user.type(nome, "Luis Eduardo");
    await user.type(email, "usuario-19@example.com");
    await user.type(mensagem, "Gostaria de agendar uma consulta.");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(
      screen.getByText("Mensagem enviada com sucesso")
    ).toBeInTheDocument();
    expect(nome).toHaveValue("");
    expect(email).toHaveValue("");
    expect(mensagem).toHaveValue("");
  });
});
