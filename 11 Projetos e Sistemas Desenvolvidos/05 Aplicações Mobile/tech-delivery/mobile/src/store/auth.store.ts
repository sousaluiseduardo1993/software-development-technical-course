import { create } from "zustand";
import { authService } from "../services/auth.service";
import { storageService } from "../services/storage.service";
import type { User } from "../types";

type AuthState = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isHydrated: boolean;
  initialize: () => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  fetchMe: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: false,
  isHydrated: false,

  initialize: async () => {
    if (get().isHydrated) {
      return;
    }

    set({ isLoading: true });
    try {
      const token = await storageService.getToken();

      if (!token) {
        set({
          token: null,
          user: null,
        });
        return;
      }

      set({ token });
      const user = await authService.me();
      set({ user });
    } catch {
      await storageService.removeToken();
      set({ token: null, user: null });
    } finally {
      set({ isHydrated: true, isLoading: false });
    }
  },

  signIn: async (input) => {
    set({ isLoading: true });
    try {
      const result = await authService.login(input);
      await storageService.saveToken(result.token);
      set({
        token: result.token,
        user: result.user,
      });
    } finally {
      set({ isLoading: false, isHydrated: true });
    }
  },

  register: async (input) => {
    set({ isLoading: true });
    try {
      const result = await authService.register(input);
      await storageService.saveToken(result.token);
      set({
        token: result.token,
        user: result.user,
      });
    } finally {
      set({ isLoading: false, isHydrated: true });
    }
  },

  signOut: async () => {
    await storageService.removeToken();
    set({
      token: null,
      user: null,
      isHydrated: true,
    });
  },

  fetchMe: async () => {
    const user = await authService.me();
    set({ user });
  },
}));
