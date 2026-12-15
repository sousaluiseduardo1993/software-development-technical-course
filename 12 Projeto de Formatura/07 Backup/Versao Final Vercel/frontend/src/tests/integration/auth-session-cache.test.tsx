import { StrictMode, type PropsWithChildren } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/shared/auth/AuthProvider";

type UnauthorizedHandler = (error: { status: number }) => void;

const userDto = {
  id: 7,
  nome: "Pessoa Atualizada",
  email: "pessoa@teste.local",
  role: "user",
  status_conta: "active",
};

const mocks = vi.hoisted(() => {
  const state = { unauthorizedHandler: null as UnauthorizedHandler | null, token: "" };
  return {
    state,
    clearCache: vi.fn(),
    onUnauthorized: vi.fn((handler: UnauthorizedHandler) => {
      state.unauthorizedHandler = handler;
      return vi.fn();
    }),
    request: vi.fn(),
    getToken: vi.fn(() => state.token),
    setToken: vi.fn((token: string) => {
      state.token = token;
    }),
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

vi.mock("@/services/queryClient", () => ({ queryClient: { clear: mocks.clearCache } }));

function Wrapper({ children }: PropsWithChildren) {
  return <AuthProvider>{children}</AuthProvider>;
}

function StrictWrapper({ children }: PropsWithChildren) {
  return (
    <StrictMode>
      <AuthProvider>{children}</AuthProvider>
    </StrictMode>
  );
}

describe("AuthProvider session cache", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.pushState({}, "", "/");
    mocks.state.token = "";
    mocks.state.unauthorizedHandler = null;
    mocks.clearCache.mockReset();
    mocks.onUnauthorized.mockClear();
    mocks.getToken.mockClear();
    mocks.setToken.mockClear();
    mocks.request.mockReset();
    mocks.request.mockImplementation(async (path: string) => {
      if (path === "/autenticacao/refresh") {
        mocks.state.token = "token-refresh";
        return { token: "token-refresh", usuario: userDto };
      }
      if (path === "/autenticacao/eu") return userDto;
      return { mensagem: "OK" };
    });
  });

  it("restaura a sessao pelo refresh cookie sem persistir JWT no navegador", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.user).toMatchObject({
        id: 7,
        name: "Pessoa Atualizada",
        accountStatus: "active",
      });
    });

    expect(mocks.request).toHaveBeenCalledWith("/autenticacao/refresh", {
      method: "POST",
      auth: false,
    });
    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it("deduplica o refresh de bootstrap sob StrictMode", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: StrictWrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    const refreshCalls = mocks.request.mock.calls.filter(
      ([path]) => path === "/autenticacao/refresh"
    );
    expect(refreshCalls).toHaveLength(1);
  });

  it("solicita revogacao remota antes de limpar a sessao local", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.loading).toBe(false));

    mocks.clearCache.mockClear();
    await act(async () => {
      await result.current.logout();
    });

    expect(mocks.request).toHaveBeenCalledWith("/autenticacao/logout", { method: "POST" });
    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
    expect(mocks.setToken).toHaveBeenCalledWith("");
    expect(
      mocks.request.mock.calls.filter(([path]) => path === "/autenticacao/refresh")
    ).toHaveLength(1);
  });

  it("limpa React Query no fluxo de unauthorized", async () => {
    renderHook(() => useAuth(), { wrapper: Wrapper });
    await waitFor(() => expect(mocks.state.unauthorizedHandler).toBeTypeOf("function"));

    mocks.clearCache.mockClear();
    act(() => mocks.state.unauthorizedHandler?.({ status: 401 }));

    expect(mocks.clearCache).toHaveBeenCalledTimes(1);
    expect(mocks.setToken).toHaveBeenCalledWith("");
  });
});
