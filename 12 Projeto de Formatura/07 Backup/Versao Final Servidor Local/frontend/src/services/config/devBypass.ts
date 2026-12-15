function toBooleanEnv(value: unknown): boolean {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes" || normalized === "on";
}

export function isDevBypassEnabled(): boolean {
  if (import.meta.env.DEV !== true) return false;
  if (toBooleanEnv(import.meta.env.VITE_DEV_BYPASS)) return true;
  return toBooleanEnv(import.meta.env.VITE_DEV_BYPASS_AUTH);
}

