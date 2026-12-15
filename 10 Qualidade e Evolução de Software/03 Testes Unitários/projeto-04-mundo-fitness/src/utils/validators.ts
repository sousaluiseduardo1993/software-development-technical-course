export function validarCampoObrigatorio(valor: unknown): boolean {
  if (typeof valor === "string") {
    return valor.trim().length > 0;
  }

  if (typeof valor === "number") {
    return Number.isFinite(valor);
  }

  if (typeof valor === "boolean") {
    return true;
  }

  return valor !== null && valor !== undefined;
}

export function validarEmail(email: string): boolean {
  if (!validarCampoObrigatorio(email)) {
    return false;
  }

  const emailNormalizado = String(email).trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado);
}
