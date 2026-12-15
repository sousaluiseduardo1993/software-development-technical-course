import type { Theme } from "@/shared/ui/mui/styles";
import { getAppTokens } from "@/theme/runtime";

function toSpacingUnit(value: number | undefined, fallback: number): number {
  return (value ?? fallback) / 8;
}

export function getSharedBrandLinkBaseSx(theme: Theme) {
  const tokens = getAppTokens(theme);
  const spacingScale = tokens.semantic?.spacing?.scale || {};

  return {
    display: "inline-flex",
    alignItems: "center",
    textDecoration: "none",
    color: "inherit",
    minWidth: 0,
    width: "fit-content",
    flexShrink: 1,
    gap: {
      xs: toSpacingUnit(spacingScale.xs, 8),
      sm: toSpacingUnit(spacingScale.sm, 12),
    },
    px: {
      xs: toSpacingUnit(spacingScale.xs, 8),
      sm: toSpacingUnit(spacingScale.sm, 12),
      md: toSpacingUnit(spacingScale.md, 16),
    },
    py: {
      xs: toSpacingUnit(spacingScale.xxs, 4),
      sm: toSpacingUnit(spacingScale.xs, 8),
    },
    minHeight: tokens.touch?.minTarget || 44,
    border: "1px solid",
    borderRadius: 12,
    transition:
      "transform 0.24s ease, border-color 0.24s ease, box-shadow 0.24s ease, background-color 0.24s ease",
    "&:hover": {
      transform: "translateY(calc(var(--dash-space-2xs) * -0.25))",
    },
  };
}
