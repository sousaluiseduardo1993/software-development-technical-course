import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FormContato from "./FormContato";

describe("FormContato", () => {
  it("valida envio vazio", async () => {
    const user = userEvent.setup();

    render(<FormContato />);

    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(screen.getByText("Nome é obrigatório")).toBeInTheDocument();
    expect(screen.getByText("Email inválido")).toBeInTheDocument();
    expect(screen.getByText("Mensagem muito curta")).toBeInTheDocument();
  });

  it("valida email sem arroba", async () => {
    const user = userEvent.setup();

    render(<FormContato />);

    await user.type(screen.getByLabelText("Nome"), "Luis Eduardo");
    await user.type(screen.getByLabelText("Email"), "maria.email.com");
    await user.type(
      screen.getByLabelText("Mensagem"),
      "Gostaria de agendar uma consulta."
    );
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(screen.getByText("Email inválido")).toBeInTheDocument();
  });

  it("valida mensagem menor que 10 caracteres", async () => {
    const user = userEvent.setup();

    render(<FormContato />);

    await user.type(screen.getByLabelText("Nome"), "Luis Eduardo");
    await user.type(screen.getByLabelText("Email"), "usuario-19@example.com");
    await user.type(screen.getByLabelText("Mensagem"), "Oi");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(screen.getByText("Mensagem muito curta")).toBeInTheDocument();
  });

  it("mostra mensagem de sucesso no envio correto", async () => {
    const user = userEvent.setup();

    render(<FormContato />);

    await user.type(screen.getByLabelText("Nome"), "Luis Eduardo");
    await user.type(screen.getByLabelText("Email"), "usuario-19@example.com");
    await user.type(
      screen.getByLabelText("Mensagem"),
      "Gostaria de agendar uma consulta."
    );
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(
      screen.getByText("Mensagem enviada com sucesso")
    ).toBeInTheDocument();
  });

  it("limpa os campos após envio correto", async () => {
    const user = userEvent.setup();

    render(<FormContato />);

    const nome = screen.getByLabelText("Nome");
    const email = screen.getByLabelText("Email");
    const mensagem = screen.getByLabelText("Mensagem");

    await user.type(nome, "Luis Eduardo");
    await user.type(email, "usuario-19@example.com");
    await user.type(mensagem, "Gostaria de agendar uma consulta.");
    await user.click(screen.getByRole("button", { name: "Enviar" }));

    expect(nome).toHaveValue("");
    expect(email).toHaveValue("");
    expect(mensagem).toHaveValue("");
  });
});
