import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import LoginPage from "../pages/LoginPage";

const authState = {
  isAuthenticated: false,
  loginUser: vi.fn()
};

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => authState
}));

describe("LoginPage", () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    authState.loginUser.mockReset();
  });

  test("valida campos obrigatorios no submit", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Informe email e senha.")).toBeInTheDocument();
    expect(authState.loginUser).not.toHaveBeenCalled();
  });

  test("exibe erro retornado pelo login", async () => {
    const user = userEvent.setup();
    authState.loginUser.mockRejectedValueOnce(new Error("Falha de login"));

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Email"), "usuario@teste.com");
    await user.type(screen.getByLabelText("Senha"), "123456");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Falha de login")).toBeInTheDocument();
  });
});
