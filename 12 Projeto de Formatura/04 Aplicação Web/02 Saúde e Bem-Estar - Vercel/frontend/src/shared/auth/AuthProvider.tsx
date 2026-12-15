import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authEndpoints } from "@/services/endpoints/auth";
import { apiClient } from "@/services/api/client";
import { ROUTES } from "@/shared/navigation/routes";
import { queryClient } from "@/services/queryClient";
import { isAppRoute } from "@/shared/navigation/publicNavigation";
import { isDevBypassEnabled } from "@/services/config/devBypass";
import type { AuthCredentials, AuthSession, AuthUser, RegisterPayload } from "@/types/models";
import type { AuthUserDto } from "@/types/api";

type AuthContextValue = {
  session: AuthSession | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (credentials: AuthCredentials) => Promise<AuthSession>;
  register: (payload: RegisterPayload) => Promise<AuthSession>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<unknown>;
  resetPassword: (payload: { token: string; newPassword: string }) => Promise<unknown>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const isDevBypassAuthEnabled = isDevBypassEnabled();

function createDevSession() {
  return {
    token: "dev-bypass-token",
    user: {
      id: "dev-local-user",
      name: "Acesso Local",
      email: "local@dev.local",
      role: "admin",
    },
  };
}

function isObjectLike(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

function readStringField(source: unknown, key: string): string {
  if (!isObjectLike(source)) return "";
  const value = Reflect.get(source, key);
  return typeof value === "string" ? value : "";
}

function normalizeAuthUser(value: AuthUserDto | unknown): AuthUser {
  if (!isObjectLike(value)) {
    throw new Error("Resposta de usuario invalida.");
  }

  const id = Reflect.get(value, "id");
  const name = readStringField(value, "nome") || readStringField(value, "name");
  const email = readStringField(value, "email");
  const role = readStringField(value, "role");
  const accountStatus =
    readStringField(value, "status_conta") || readStringField(value, "accountStatus");

  if ((typeof id !== "string" && typeof id !== "number") || !name || !email || !role) {
    throw new Error("Resposta de usuario invalida.");
  }

  return accountStatus
    ? { id, name, email, role, accountStatus }
    : { id, name, email, role };
}

let restoreSessionPromise: Promise<AuthSession> | null = null;

function restoreSessionFromCookie(): Promise<AuthSession> {
  if (restoreSessionPromise) return restoreSessionPromise;

  restoreSessionPromise = authEndpoints
    .refresh()
    .then((refreshed) => ({
      token: refreshed.token,
      user: normalizeAuthUser(refreshed.usuario),
    }))
    .finally(() => {
      restoreSessionPromise = null;
    });

  return restoreSessionPromise;
}

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const [session, setSession] = useState<AuthSession | null>(
    () => (isDevBypassAuthEnabled ? createDevSession() : null)
  );
  const [loading, setLoading] = useState(true);
  const clearSessionCache = useCallback(() => {
    queryClient.clear();
  }, []);

  useEffect(() => {
    apiClient.setToken(session?.token || "");
  }, [session]);

  useEffect(() => {
    if (isDevBypassAuthEnabled) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    async function bootstrap() {
      try {
        const nextSession = await restoreSessionFromCookie();
        if (!active) return;
        setSession(nextSession);
      } catch {
        if (!active) return;
        apiClient.setToken("");
        setSession(null);
        clearSessionCache();
      } finally {
        if (active) setLoading(false);
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, [clearSessionCache]);

  useEffect(() => {
    return apiClient.onUnauthorized(() => {
      clearSessionCache();
      setSession(null);
      setLoading(false);
      if (isAppRoute(window.location.pathname)) {
        window.location.replace(ROUTES.login);
      }
    });
  }, [clearSessionCache]);

  const login = useCallback(async (credentials: AuthCredentials) => {
    if (isDevBypassAuthEnabled) {
      const nextSession = {
        ...createDevSession(),
        user: {
          ...createDevSession().user,
          email: credentials?.email || "local@dev.local",
          name: "Acesso Local",
          role: "admin",
        },
      };
      setSession(nextSession);
      return nextSession;
    }

    const data = await authEndpoints.login({
      email: credentials?.email || "",
      password: credentials?.password || "",
    });

    const nextSession: AuthSession = { token: data.token, user: normalizeAuthUser(data.usuario) };
    setSession(nextSession);
    return nextSession;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    if (isDevBypassAuthEnabled) {
      const nextSession = {
        ...createDevSession(),
        user: {
          ...createDevSession().user,
          name: payload?.name || "Acesso Local",
          email: payload?.email || "local@dev.local",
          role: "admin",
        },
      };
      setSession(nextSession);
      return nextSession;
    }

    const data = await authEndpoints.register({
      name: payload?.name || "",
      email: payload?.email || "",
      password: payload?.password || "",
    });

    const nextSession: AuthSession = { token: data.token, user: normalizeAuthUser(data.usuario) };
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (!isDevBypassAuthEnabled && apiClient.getToken()) {
        await authEndpoints.logout();
      }
    } catch {
      // Logout local deve acontecer mesmo com sessao expirada ou rede indisponivel.
    } finally {
      clearSessionCache();
      setSession(null);
      apiClient.setToken("");
    }
  }, [clearSessionCache]);

  const requestPasswordReset = useCallback(async (email: string) => {
    if (isDevBypassAuthEnabled) {
      return { message: `Modo local ativo para ${email || "usuário"}.` };
    }

    return authEndpoints.requestPasswordReset(email);
  }, []);

  const resetPassword = useCallback(async ({
    token,
    newPassword
  }: {
    token: string;
    newPassword: string;
  }) => {
    if (isDevBypassAuthEnabled) {
      return { message: "Senha atualizada no modo local.", token, newPassword };
    }

    return authEndpoints.resetPassword({ token, newPassword });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token),
      loading,
      login,
      register,
      logout,
      requestPasswordReset,
      resetPassword,
    }),
    [session, loading, login, register, logout, requestPasswordReset, resetPassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de AuthProvider.");
  }
  return context;
}


