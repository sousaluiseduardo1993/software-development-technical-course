import { apiClient } from "@/services/api/client";
import type { AuthSessionResponseDto, AuthUserDto } from "@/types/api";

type LoginPayload = {
  email: string;
  password: string;
};

type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};

type ConfirmEmailPayload = {
  token: string;
};

export const authEndpoints = {
  async refresh() {
    const session = await apiClient.request<AuthSessionResponseDto>("/autenticacao/refresh", {
      method: "POST",
      auth: false,
    });
    apiClient.setToken(session.token || "");
    return session;
  },

  async currentUser() {
    return apiClient.request<AuthUserDto>("/autenticacao/eu", { method: "GET" });
  },

  async login(payload: LoginPayload) {
    return apiClient.request<AuthSessionResponseDto>("/autenticacao/login", {
      method: "POST",
      auth: false,
      body: {
        email: payload.email,
        senha: payload.password,
      },
    });
  },

  async register(payload: RegisterPayload) {
    return apiClient.request<AuthSessionResponseDto>("/autenticacao/cadastro", {
      method: "POST",
      auth: false,
      body: {
        nome: payload.name,
        email: payload.email,
        senha: payload.password,
      },
    });
  },

  async logout() {
    return apiClient.request<{ mensagem?: string }>("/autenticacao/logout", {
      method: "POST",
    });
  },

  async requestPasswordReset(email: string) {
    return apiClient.request("/autenticacao/esqueci-senha", {
      method: "POST",
      auth: false,
      body: { email },
    });
  },

  async resetPassword(payload: ResetPasswordPayload) {
    return apiClient.request("/autenticacao/redefinir-senha", {
      method: "POST",
      auth: false,
      body: {
        token: payload.token,
        nova_senha: payload.newPassword,
      },
    });
  },

  async confirmEmail(payload: ConfirmEmailPayload) {
    return apiClient.request("/autenticacao/confirmar-email", {
      method: "POST",
      auth: false,
      body: {
        token: payload.token,
      },
    });
  },
};
