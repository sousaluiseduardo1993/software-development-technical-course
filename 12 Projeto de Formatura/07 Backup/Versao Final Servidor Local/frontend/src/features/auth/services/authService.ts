import { authEndpoints } from "@/services/endpoints/auth";

export const authService = {
  async confirmEmail(token: string) {
    return authEndpoints.confirmEmail({ token });
  },
};
