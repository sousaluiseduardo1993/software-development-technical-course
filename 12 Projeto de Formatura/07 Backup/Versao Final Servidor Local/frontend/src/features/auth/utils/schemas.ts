import { hasMinLength, isEmail, isRequired, passwordsMatch } from "@/features/auth/utils/validators";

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
  if (!hasMinLength(password, 6)) {
    return "A senha deve ter ao menos 6 caracteres.";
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
  if (!hasMinLength(newPassword, 6)) {
    return "A nova senha deve ter ao menos 6 caracteres.";
  }
  if (!passwordsMatch(newPassword, confirmPassword)) {
    return "As senhas não conferem.";
  }
  return "";
}
