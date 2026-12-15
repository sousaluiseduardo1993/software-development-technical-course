export const EMAIL_MAX_LENGTH = 160;

export function normalizarEmail(valor) {
  return String(valor || "").trim().toLowerCase();
}

export function emailValido(valor) {
  const email = normalizarEmail(valor);
  return email.length > 0 && email.length <= EMAIL_MAX_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
