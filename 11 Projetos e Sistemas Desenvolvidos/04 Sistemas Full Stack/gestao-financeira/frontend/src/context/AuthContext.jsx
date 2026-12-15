import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { AUTH_TOKEN_KEY } from "../constants/storageKeys";
import { getProfile, login, register } from "../services/authService";
import { registerUnauthorizedHandler } from "../services/api";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem(AUTH_TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const saveSession = useCallback((authData) => {
    localStorage.setItem(AUTH_TOKEN_KEY, authData.token);
    setToken(authData.token);
    setUser(authData.user);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function hydrateSession() {
      const savedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!savedToken) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await getProfile();
        if (isMounted) {
          setUser(profile);
          setToken(savedToken);
        }
      } catch (error) {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    hydrateSession();

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      clearSession();
    });

    if (typeof window === "undefined") {
      return () => {
        unregister();
      };
    }

    function handleStorage(event) {
      if (event.key === AUTH_TOKEN_KEY && !event.newValue) {
        clearSession();
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      unregister();
      window.removeEventListener("storage", handleStorage);
    };
  }, [clearSession]);

  const registerUser = useCallback(async (payload) => {
    const data = await register(payload);
    saveSession(data);
    return data;
  }, [saveSession]);

  const loginUser = useCallback(async (payload) => {
    const data = await login(payload);
    saveSession(data);
    return data;
  }, [saveSession]);

  const logout = clearSession;

  const refreshProfile = useCallback(async () => {
    const profile = await getProfile();
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      registerUser,
      loginUser,
      logout,
      refreshProfile
    }),
    [user, token, loading, registerUser, loginUser, logout, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
