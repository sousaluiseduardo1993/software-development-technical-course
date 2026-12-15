import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/features/auth/components/forms/LoginForm";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  requestPasswordReset: vi.fn(),
  navigate: vi.fn(),
  preloadDashboardRoutes: vi.fn(() => new Promise(() => {})),
  resolvePostAuthTarget: vi.fn(() => "/app/inicio"),
}));

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => ({
    login: mocks.login,
    requestPasswordReset: mocks.requestPasswordReset,
  }),
}));

vi.mock("@/shared/navigation/routePreloader", () => ({
  preloadDashboardRoutes: mocks.preloadDashboardRoutes,
}));

vi.mock("@/shared/navigation/publicNavigation", async () => {
  const actual = await vi.importActual("@/shared/navigation/publicNavigation");
  return {
    ...actual,
    resolvePostAuthTarget: mocks.resolvePostAuthTarget,
  };
});

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mocks.navigate,
  };
});

describe("LoginForm integration", () => {
  beforeEach(() => {
    mocks.login.mockReset();
    mocks.requestPasswordReset.mockReset();
    mocks.navigate.mockReset();
    mocks.preloadDashboardRoutes.mockClear();
    mocks.resolvePostAuthTarget.mockClear();

    mocks.login.mockResolvedValue(undefined);
    mocks.requestPasswordReset.mockResolvedValue({});
  });

  it("navega apos login sem bloquear pelo preload em segundo plano", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={[{ pathname: "/login", state: { from: { pathname: "/app/agenda" } } }]}
      >
        <LoginForm />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/e-mail/i), "dev@saude-bem-estar.test");
    await user.type(screen.getByLabelText(/senha/i), "FixtureSenha#9-2026");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(mocks.login).toHaveBeenCalledWith({
        email: "dev@saude-bem-estar.test",
        password: "FixtureSenha#9-2026",
      });
    });

    await waitFor(() => {
      expect(mocks.resolvePostAuthTarget).toHaveBeenCalled();
      expect(mocks.navigate).toHaveBeenCalledWith("/app/inicio", { replace: true });
    });

    expect(mocks.preloadDashboardRoutes).toHaveBeenCalledTimes(1);
  });

  it("redireciona admin autenticado para /app/admin", async () => {
    const user = userEvent.setup();
    mocks.login.mockResolvedValue({
      token: "admin-token",
      user: { id: 1, nome: "Admin", email: "admin@sbe.local", role: "admin" },
    });

    render(
      <MemoryRouter initialEntries={[{ pathname: "/login" }]}>
        <LoginForm />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/e-mail/i), "admin@sbe.local");
    await user.type(screen.getByLabelText(/senha/i), "FixtureSenha#9-2026");
    await user.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(mocks.navigate).toHaveBeenCalledWith("/app/admin", { replace: true });
    });
  });

  it("valida e confirma fluxo de redefinição de senha com copy PT-BR", async () => {
    const user = userEvent.setup();
    mocks.requestPasswordReset.mockResolvedValue({ token_local: "token-local-123" });

    render(
      <MemoryRouter initialEntries={[{ pathname: "/login" }]}>
        <LoginForm />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Esqueceu sua senha?" }));
    expect(
      screen.getByText(/Informe o e-mail cadastrado para receber as instru..es de redefini..o de senha\./i)
    ).toBeInTheDocument();
    const dialog = screen.getByRole("dialog", { name: "Recuperar acesso" });

    await user.type(within(dialog).getByLabelText(/e.?mail/i), "email-invalido");
    await user.click(within(dialog).getByRole("button", { name: /Enviar instru..es/i }));

    expect(mocks.requestPasswordReset).not.toHaveBeenCalled();

    await user.clear(within(dialog).getByLabelText(/e.?mail/i));
    await user.type(within(dialog).getByLabelText(/e.?mail/i), "dev@saude-bem-estar.test");
    await user.click(within(dialog).getByRole("button", { name: /Enviar instru..es/i }));

    await waitFor(() => {
      expect(mocks.requestPasswordReset).toHaveBeenCalledWith("dev@saude-bem-estar.test");
    });

    expect(screen.getByText(/Solicitação processada\./)).toBeInTheDocument();
  });
});
