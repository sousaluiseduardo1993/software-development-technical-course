import { hasMinLength, isEmail, isRequired, passwordsMatch } from "@/features/auth/utils/validators";

export const PASSWORD_MIN_LENGTH = 6;

type LoginFormValues = {
  email: string;
  password: string;
};

type RegisterFormValues = {
  name: string;
  email: string;
  password: string;
};

type ResetPasswordFormValues = {
  token: string;
  newPassword: string;
  confirmPassword: string;
};

export function validateLoginForm({ email, password }: LoginFormValues): string {
  if (!isRequired(email) || !isRequired(password)) {
    return "Preencha e-mail e senha.";
  }
  if (!isEmail(email)) {
    return "Informe um e-mail válido.";
  }
  return "";
}

export function validateRegisterForm({ name, email, password }: RegisterFormValues): string {
  if (!isRequired(name) || !isRequired(email) || !isRequired(password)) {
    return "Preencha todos os campos.";
  }
  if (!isEmail(email)) {
    return "Informe um e-mail válido.";
  }
  if (!hasMinLength(password, PASSWORD_MIN_LENGTH)) {
    return `A senha deve ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  return "";
}

export function validateResetPasswordForm({
  token,
  newPassword,
  confirmPassword,
}: ResetPasswordFormValues): string {
  if (!token) {
    return "Token inválido ou ausente.";
  }
  if (!hasMinLength(newPassword, PASSWORD_MIN_LENGTH)) {
    return `A nova senha deve ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  }
  if (!passwordsMatch(newPassword, confirmPassword)) {
    return "As senhas não conferem.";
  }
  return "";
}
