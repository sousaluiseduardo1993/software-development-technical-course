function toNonNegativeNumber(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, parsed);
}

export function getHydrationProgress(consumedMl: unknown, goalMl: unknown): {
  percentRaw: number;
  percentChart: number;
  overflowMl: number;
} {
  const safeConsumedMl = toNonNegativeNumber(consumedMl);
  const safeGoalMl = toNonNegativeNumber(goalMl);

  if (!safeGoalMl) {
    return {
      percentRaw: 0,
      percentChart: 0,
      overflowMl: 0,
    };
  }

  const percentRaw = Math.max(0, Math.round((safeConsumedMl / safeGoalMl) * 100));
  const percentChart = Math.max(0, Math.min(100, percentRaw));
  const overflowMl = Math.max(0, safeConsumedMl - safeGoalMl);

  return {
    percentRaw,
    percentChart,
    overflowMl,
  };
}
