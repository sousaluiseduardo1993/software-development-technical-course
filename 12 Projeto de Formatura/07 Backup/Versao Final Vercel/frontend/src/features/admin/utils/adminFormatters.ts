type StatusColor = "warning" | "error" | "success";

export function formatCurrency(centavos: unknown, moeda = "BRL"): string {
  const value = Number(centavos || 0) / 100;
  try {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: moeda }).format(value);
  } catch {
    return `R$ ${value.toFixed(2)}`;
  }
}

export function formatDateTime(value: unknown): string {
  if (!value) return "-";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "-";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(date);
  } catch {
    return String(value);
  }
}

export function statusLabel(status = "active"): string {
  const normalized = String(status || "active").toLowerCase();
  if (normalized === "blocked") return "Bloqueada";
  if (normalized === "soft_deleted") return "Soft delete";
  return "Ativa";
}

export function statusColor(status = "active"): StatusColor {
  const normalized = String(status || "active").toLowerCase();
  if (normalized === "blocked") return "warning";
  if (normalized === "soft_deleted") return "error";
  return "success";
}

export function isStepUpError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = "code" in error ? (error as { code?: unknown }).code : undefined;
  return typeof code === "string" && code.toUpperCase().startsWith("STEP_UP");
}
