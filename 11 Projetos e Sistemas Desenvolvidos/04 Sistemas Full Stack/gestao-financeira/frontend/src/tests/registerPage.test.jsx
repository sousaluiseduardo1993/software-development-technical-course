import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import RegisterPage from "../pages/RegisterPage";

const authState = {
  isAuthenticated: false,
  registerUser: vi.fn()
};

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => authState
}));

describe("RegisterPage", () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    authState.registerUser.mockReset();
  });

  test("valida campos obrigatorios no cadastro", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(await screen.findByText("Preencha nome, email e senha.")).toBeInTheDocument();
    expect(authState.registerUser).not.toHaveBeenCalled();
  });

  test("exibe erro retornado pelo cadastro", async () => {
    const user = userEvent.setup();
    authState.registerUser.mockRejectedValueOnce(new Error("Falha de cadastro"));

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Nome completo"), "Usuario Teste");
    await user.type(screen.getByLabelText("Email"), "usuario@teste.com");
    await user.type(screen.getByLabelText("Senha"), "123456");
    await user.click(screen.getByRole("button", { name: "Cadastrar" }));

    expect(await screen.findByText("Falha de cadastro")).toBeInTheDocument();
  });
});
