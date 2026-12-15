import type { Identifier } from "@/types/global";

export type AuthUserModel = {
  id: Identifier;
  name: string;
  email: string;
  role: string;
  accountStatus?: string;
};

export type AuthSessionModel = {
  token: string;
  user: AuthUserModel;
};

export type AuthUser = AuthUserModel;
export type AuthSession = AuthSessionModel;

export type AuthCredentials = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};
