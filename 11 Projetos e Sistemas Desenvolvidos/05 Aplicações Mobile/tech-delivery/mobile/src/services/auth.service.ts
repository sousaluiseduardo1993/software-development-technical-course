import { api } from "./api";
import type { ApiDataResponse, AuthResponse, User } from "../types";

export const authService = {
  async register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/register", input);
    return response.data;
  },

  async login(input: { email: string; password: string }): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", input);
    return response.data;
  },

  async me(): Promise<User> {
    const response = await api.get<ApiDataResponse<User> | { user: User }>("/auth/me");
    if ("user" in response.data) {
      return response.data.user;
    }
    return response.data.data;
  },
};
