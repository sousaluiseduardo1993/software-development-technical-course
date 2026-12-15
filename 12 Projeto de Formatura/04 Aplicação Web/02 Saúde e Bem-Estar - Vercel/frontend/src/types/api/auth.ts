import type {
  AuthSessionData,
  LoginInput,
  PasswordResetInput,
  PasswordResetRequestInput,
  RegisterInput,
  User,
} from "@/types/generated";

export type AuthUserDto = User;

export type AuthSessionResponseDto = AuthSessionData;

export type AuthLoginRequestDto = LoginInput;

export type AuthRegisterRequestDto = RegisterInput;

export type AuthRequestPasswordResetDto = PasswordResetRequestInput;

export type AuthResetPasswordRequestDto = PasswordResetInput;

export type AuthRequestPasswordResetResponseDto = {
  mensagem: string;
  token_local?: string;
};

export type AuthResetPasswordResponseDto = {
  mensagem: string;
};
