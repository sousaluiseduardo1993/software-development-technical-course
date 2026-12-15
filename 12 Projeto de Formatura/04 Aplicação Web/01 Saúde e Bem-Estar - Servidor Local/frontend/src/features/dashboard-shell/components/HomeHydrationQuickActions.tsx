import { styled } from "@/shared/ui/mui/styles";
import { AppButton, AppStack } from "@/shared/components";
import type { ReactElement } from "react";
import LocalDrinkRoundedIcon from "@/shared/ui/icons/LocalDrinkRounded";
import { Typography } from "@/shared/ui/mui";
type HomeHydrationQuickActionsProps = {
  stepMl: number;
  refreshing: boolean;
  canRemove: boolean;
  onAddWater: () => void | Promise<void>;
  onRemoveWater: () => void | Promise<void>;
};

const QuickActionsRoot = styled(AppStack)({
  padding: "var(--dash-rhythm-card-padding-compact)",
  borderRadius: "var(--dash-radius-lg)",
  border: "1px solid var(--dash-solid-card-border)",
  background:
    "linear-gradient(155deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))",
  boxShadow: "none",
});

const QuickActionsRow = styled(AppStack)({});

const QuickActionButton = styled(AppButton)({
  flex: 1,
  minWidth: 0,
  minHeight: "var(--dash-control-min-height)",
});

const StepLabel = styled(Typography)({
  textAlign: "center",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  fontWeight: 700,
});

export function HomeHydrationQuickActions({
  stepMl,
  refreshing,
  canRemove,
  onAddWater,
  onRemoveWater,
}: HomeHydrationQuickActionsProps): ReactElement {
  return (
    <QuickActionsRoot spacing={1} role="group" aria-label="Ações rápidas de água">
      <QuickActionsRow direction="row" spacing={1}>
        <QuickActionButton
          id="homeQuickAddWater"
          action="primary"
          startIcon={<LocalDrinkRoundedIcon />}
          onClick={onAddWater}
          disabled={refreshing}
        >
          + água
        </QuickActionButton>
        <QuickActionButton
          id="homeQuickRemoveWater"
          action="secondary"
          onClick={onRemoveWater}
          disabled={refreshing || !canRemove}
        >
          - água
        </QuickActionButton>
      </QuickActionsRow>

      <StepLabel variant="caption" color="text.secondary">
        {stepMl} ml por toque
      </StepLabel>
    </QuickActionsRoot>
  );
}
