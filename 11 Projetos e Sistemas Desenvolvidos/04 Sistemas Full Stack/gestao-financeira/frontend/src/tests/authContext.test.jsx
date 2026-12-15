import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";
import { AuthProvider } from "../context/AuthContext";
import { useAuth } from "../hooks/useAuth";

const getProfileMock = vi.fn();
const loginMock = vi.fn();
const registerMock = vi.fn();
let unauthorizedCallback = null;

vi.mock("../services/authService", () => ({
  getProfile: (...args) => getProfileMock(...args),
  login: (...args) => loginMock(...args),
  register: (...args) => registerMock(...args)
}));

vi.mock("../services/api", () => ({
  registerUnauthorizedHandler: (callback) => {
    unauthorizedCallback = callback;
    return () => {
      unauthorizedCallback = null;
    };
  }
}));

function AuthProbe() {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return <div>carregando</div>;
  }

  return <div>{isAuthenticated ? "autenticado" : "anonimo"}</div>;
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    unauthorizedCallback = null;
  });

  test("limpa sessao quando callback global de nao autorizado e disparado", async () => {
    localStorage.setItem(AUTH_TOKEN_KEY, "token_valido");
    getProfileMock.mockResolvedValueOnce({
      id: 1,
      nome: "Usuario Teste",
      email: "usuario@teste.com"
    });

    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    expect(await screen.findByText("autenticado")).toBeInTheDocument();
    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBe("token_valido");

    unauthorizedCallback?.();

    await waitFor(() => {
      expect(screen.getByText("anonimo")).toBeInTheDocument();
    });

    expect(localStorage.getItem(AUTH_TOKEN_KEY)).toBeNull();
  });
});
