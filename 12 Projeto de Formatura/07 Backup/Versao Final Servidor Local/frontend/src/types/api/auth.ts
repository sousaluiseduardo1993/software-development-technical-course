import type { Identifier } from "@/types/api/common";

export type AuthUserDto = {
  id: Identifier;
  nome: string;
  email: string;
  role: string;
  status_conta?: string;
};

export type AuthSessionResponseDto = {
  token: string;
  usuario: AuthUserDto;
};

export type AuthLoginRequestDto = {
  email: string;
  senha: string;
};

export type AuthRegisterRequestDto = {
  nome: string;
  email: string;
  senha: string;
};

export type AuthRequestPasswordResetDto = {
  email: string;
};

export type AuthResetPasswordRequestDto = {
  token: string;
  nova_senha: string;
};

export type AuthRequestPasswordResetResponseDto = {
  mensagem: string;
  token_local?: string;
};

export type AuthResetPasswordResponseDto = {
  mensagem: string;
};
