export function formatNumber(value: unknown, locale = "pt-BR"): string {
  const num = Number(value) || 0;
  return new Intl.NumberFormat(locale).format(num);
}

export function formatMl(current: unknown, goal: unknown): string {
  return `${formatNumber(current)}/${formatNumber(goal)} ml`;
}

export function clampPercent(value: unknown): number {
  const number = Number(value) || 0;
  return Math.max(0, Math.min(100, number));
}
