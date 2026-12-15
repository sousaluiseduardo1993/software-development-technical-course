import type { PropsWithChildren } from "react";
import { renderHook, waitFor, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/shared/auth/AuthProvider";

type UnauthorizedError = { status: number };
type UnauthorizedHandler = (error: UnauthorizedError) => void;

const mocks = vi.hoisted(() => {
  const state = { unauthorizedHandler: null as UnauthorizedHandler | null };

  return {
    state,
    clearCache: vi.fn(),
    onUnauthorized: vi.fn((handler: UnauthorizedHandler) => {
      state.unauthorizedHandler = handler;
      return vi.fn();
    }),
    request: vi.fn(),
    getToken: vi.fn(),
    setToken: vi.fn(),
  };
});

vi.mock("@/services/api/client", () => ({
  apiClient: {
    setToken: mocks.setToken,
    getToken: mocks.getToken,
    request: mocks.request,
    onUnauthorized: mocks.onUnauthorized,
  },
}));

vi.mock("@/services/queryClient", () => ({
  queryClient: {
    clear: mocks.clearCache,
  },
}));

function Wrapper({ children }: PropsWithChildren) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("AuthProvider session cache", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, "", "/");
    mocks.clearCache.mockReset();
    mocks.onUnauthorized.mockClear();
    mocks.request.mockReset();
    mocks.getToken.mockReset();
    mocks.getToken.mockReturnValue("");
    mocks.setToken.mockReset();
    mocks.state.unauthorizedHandler = null;
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("limpa React Query no logout", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    mocks.clearCache.mockClear();

    await act(async () => {
      await result.current.logout();
    });

    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
  });

  it("normaliza o DTO do backend ao revalidar uma sessao persistida", async () => {
    window.localStorage.setItem(
      "sbe_session_v1",
      JSON.stringify({
        token: "token-persistido",
        user: {
          id: 7,
          nome: "Nome anterior",
          email: "pessoa@teste.local",
          role: "user",
          status_conta: "active",
        },
      })
    );
    mocks.request.mockResolvedValue({
      id: 7,
      nome: "Pessoa Atualizada",
      email: "pessoa@teste.local",
      role: "user",
      status_conta: "active",
    });

    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.user).toMatchObject({
        id: 7,
        name: "Pessoa Atualizada",
        accountStatus: "active",
      });
    });
  });

  it("solicita revogacao remota antes de limpar a sessao local", async () => {
    mocks.getToken.mockReturnValue("token-ativo");
    mocks.request.mockResolvedValue({ mensagem: "Sessao encerrada com sucesso." });

    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.logout();
    });

    expect(mocks.request).toHaveBeenCalledWith("/autenticacao/logout", { method: "POST" });
    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
    expect(mocks.setToken).toHaveBeenCalledWith("");
  });

  it("limpa React Query no fluxo de unauthorized", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const unauthorizedHandler = mocks.state.unauthorizedHandler;
    expect(typeof unauthorizedHandler).toBe("function");

    if (!unauthorizedHandler) {
      throw new Error("Handler de unauthorized não registrado.");
    }

    mocks.clearCache.mockClear();

    act(() => {
      unauthorizedHandler({ status: 401 });
    });

    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
  });
});
