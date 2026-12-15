import LocalDrinkRoundedIcon from "@/shared/ui/icons/LocalDrinkRounded";
import SettingsRoundedIcon from "@/shared/ui/icons/SettingsRounded";
import { CircularProgress, ToggleButton, ToggleButtonGroup, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { useMemo } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { formatMl, formatNumber } from "@/shared/utils/format";
import { AppAlert, AppBox, AppButton, AppCard, AppStack } from "@/shared/components";

const STEP_OPTIONS = [100, 250, 500] as const;

type HydrationStatusCardProps = {
  consumedMl: number;
  goalMl: number;
  percentRaw: number;
  progressPercent: number;
  overflowMl: number;
  stepMl: number;
  loading: boolean;
  refreshing: boolean;
  error: string;
  onAddWater: () => void;
  onRemoveWater: () => void;
  onStepChange: (nextStep: number) => void;
  onOpenGoal: () => void;
};

const HydrationRingTrack = styled(CircularProgress)({
  color: "var(--mui-palette-action-selected)",
});

const HydrationRingValue = styled(CircularProgress, {
  shouldForwardProp: (prop) => prop !== "overflow",
})<{ overflow: boolean }>(({ overflow }) => ({
  color: overflow ? "var(--mui-palette-warning-main)" : "var(--mui-palette-primary-main)",
}));

const HydrationRingWrap = styled(AppBox)(({ theme }) => ({
  width: "var(--dash-hydration-ring-size)",
  height: "var(--dash-hydration-ring-size)",
  display: "grid",
  placeItems: "center",
  position: "relative",
  "& > *": {
    gridArea: "1 / 1",
  },
  "&::before": {
    content: '""',
    position: "absolute",
    borderRadius: "50%",
    inset: `clamp(${theme.spacing(1)}, 5%, ${theme.spacing(1.375)})`,
    border: "1px solid var(--dash-solid-card-border)",
    backgroundColor:
      "color-mix(in srgb, var(--dash-surface-2) 72%, var(--dash-surface-1))",
    boxShadow: "inset 0 0 0 1px var(--dash-border-soft)",
    pointerEvents: "none",
  },
}));

const HydrationRingCenter = styled(AppStack)({
  width: "min(72%, 9.5rem)",
  position: "relative",
  zIndex: 1,
  textAlign: "center",
  pointerEvents: "none",
});

const HydrationPercent = styled(Typography)({
  fontVariantNumeric: "tabular-nums",
  letterSpacing: "-0.03em",
});

const HydrationCard = styled(AppCard)({
  width: "100%",
  minWidth: 0,
  maxWidth: "100%",
  marginInline: "auto",
});

const HydrationLayout = styled(AppBox)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  alignItems: "start",
  gap: theme.spacing(2),
  [theme.breakpoints.up("lg")]: {
    gridTemplateColumns: "minmax(280px, 0.42fr) minmax(380px, 0.58fr)",
    columnGap: "var(--dash-hydration-desktop-column-gap, 1.75rem)",
    rowGap: theme.spacing(1.25),
  },
}));

const HydrationInfoColumn = styled(AppStack)(({ theme }) => ({
  width: "100%",
  gap: theme.spacing(1),
  alignItems: "center",
  textAlign: "center",
  [theme.breakpoints.up("lg")]: {
    paddingRight: theme.spacing(2.5),
    borderRight: "1px solid var(--dash-border-soft)",
  },
}));

const HydrationDisplay = styled(AppBox)({
  width: "100%",
  display: "flex",
  justifyContent: "center",
});

const HydrationActionsColumn = styled(AppStack)(({ theme }) => ({
  width: "100%",
  alignItems: "stretch",
  [theme.breakpoints.up("lg")]: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
}));

const HydrationActionsRail = styled(AppStack)(({ theme }) => ({
  width: "100%",
  gap: theme.spacing(1),
  padding: theme.spacing(1.5),
  border: 0,
  borderRadius: "var(--dash-radius-lg)",
  backgroundColor:
    "color-mix(in srgb, var(--dash-surface-2) 82%, var(--dash-surface-1))",
  boxShadow: "inset 0 0 0 1px var(--dash-border-soft)",
  [theme.breakpoints.up("lg")]: {
    width: "min(100%, 460px)",
    gap: "var(--dash-hydration-desktop-actions-gap, 0.75rem)",
  },
  [theme.breakpoints.up("xl")]: {
    width: "min(100%, var(--dash-hydration-actions-rail-max, 520px))",
  },
}));

const HydrationStepSelector = styled(ToggleButtonGroup)({
  width: "100%",
});

const HydrationStepButton = styled(ToggleButton)({
  minWidth: "var(--dash-hydration-step-button-min-width, 72px)",
  flex: 1,
});

const HydrationActionButtons = styled(AppBox)(({ theme }) => ({
  width: "100%",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gap: theme.spacing(1),
  "& .MuiButton-root": {
    width: "100%",
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns:
      "repeat(2, minmax(var(--dash-hydration-desktop-button-min-width, 170px), 1fr))",
  },
}));

const GoalActionButton = styled(AppButton)({
  justifyContent: "flex-start",
  paddingInline: 0,
  minHeight: "var(--dash-control-min-height)",
  alignSelf: "flex-start",
});

const HydrationSummaryBlock = styled(AppStack)({
  width: "100%",
  "& .MuiTypography-root": {
    maxWidth: "42ch",
  },
});

export function HydrationStatusCard({
  consumedMl,
  goalMl,
  percentRaw,
  progressPercent,
  overflowMl,
  stepMl,
  loading,
  refreshing,
  error,
  onAddWater,
  onRemoveWater,
  onStepChange,
  onOpenGoal,
}: HydrationStatusCardProps) {
  const chartPercent = Math.max(0, Math.min(100, Number(progressPercent || 0)));
  const visiblePercent = Math.max(0, Number(percentRaw || 0));
  const safeOverflowMl = Math.max(0, Number(overflowMl || 0));
  const safeStepMl = STEP_OPTIONS.includes(Number(stepMl) as (typeof STEP_OPTIONS)[number])
    ? Number(stepMl)
    : 250;
  const hasOverflow = safeOverflowMl > 0;
  const ringLabel = useMemo(
    () =>
      `Consumo ${formatNumber(consumedMl)} ml de ${formatNumber(goalMl)} ml. ${formatNumber(
        visiblePercent
      )}% da meta.`,
    [consumedMl, goalMl, visiblePercent]
  );

  function handleStepChange(_event: ReactMouseEvent<HTMLElement>, nextStep: number | null): void {
    if (!nextStep) return;
    onStepChange(nextStep);
  }

  return (
    <HydrationCard
      className="dashboard-hydration-card"
      layout="dashboard-panel"
      contentClassName="dashboard-card-content dashboard-hydration-card-content"
      aria-busy={loading || refreshing ? "true" : "false"}
      data-loading={loading ? "true" : "false"}
    >
      <HydrationLayout className="dashboard-hydration-layout" data-testid="hydration-layout-grid">
        <HydrationInfoColumn>
          <AppStack spacing={0.35} alignItems="center">
            <Typography variant="h5">Controle de hidratação</Typography>
            <Typography variant="body2" color="text.secondary">
              Acompanhe o consumo de hoje e ajuste sua meta diária.
            </Typography>
          </AppStack>

          {error ? <AppAlert severity="error">{error}</AppAlert> : null}

          <HydrationDisplay id="hydrationDisplay" aria-live="polite" aria-busy={loading ? "true" : "false"}>
            <HydrationRingWrap role="img" aria-label={ringLabel}>
              <HydrationRingTrack
                variant="determinate"
                value={100}
                size="var(--dash-hydration-ring-size)"
                thickness={4}
                aria-hidden="true"
              />
              <HydrationRingValue
                variant="determinate"
                value={chartPercent}
                size="var(--dash-hydration-ring-size)"
                thickness={4}
                overflow={hasOverflow}
                aria-hidden="true"
              />
              <HydrationRingCenter spacing={0.2} alignItems="center" data-testid="hydration-ring-center">
                <HydrationPercent
                  id="hydrationPercentValue"
                  variant="h4"
                  fontWeight={800}
                  lineHeight={1}
                >
                  {formatNumber(visiblePercent)}%
                </HydrationPercent>
                <Typography id="hydrationConsumedValue" fontWeight={800}>
                  {formatNumber(consumedMl)} ml
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Meta: {formatNumber(goalMl)} ml
                </Typography>
              </HydrationRingCenter>
            </HydrationRingWrap>
          </HydrationDisplay>

          {hasOverflow ? (
            <Typography color="warning.main" fontWeight={700}>
              Acima da meta: +{formatNumber(safeOverflowMl)} ml
            </Typography>
          ) : null}
        </HydrationInfoColumn>

        <HydrationActionsColumn>
          <HydrationActionsRail data-testid="hydration-actions-rail">
            <AppStack spacing={0.2}>
              <Typography fontWeight={700}>Ajuste rápido</Typography>
              <Typography variant="body2" color="text.secondary">
                Escolha a quantidade usada em cada registro.
              </Typography>
            </AppStack>

            <HydrationStepSelector
              id="hydrationStep"
              value={safeStepMl}
              exclusive
              size="small"
              onChange={handleStepChange}
              aria-label="Selecionar passo de água"
            >
              {STEP_OPTIONS.map((stepOption) => (
                <HydrationStepButton key={stepOption} value={stepOption} aria-label={`Passo ${stepOption} ml`}>
                  {stepOption} ml
                </HydrationStepButton>
              ))}
            </HydrationStepSelector>

            <HydrationActionButtons data-testid="hydration-action-buttons">
              <AppButton
                id="addWater"
                action="primary"
                startIcon={<LocalDrinkRoundedIcon />}
                onClick={onAddWater}
                disabled={refreshing}
              >
                + água
              </AppButton>
              <AppButton
                id="removeWater"
                action="secondary"
                onClick={onRemoveWater}
                disabled={refreshing || consumedMl <= 0}
              >
                - água
              </AppButton>
            </HydrationActionButtons>

            <GoalActionButton
              id="setGoal"
              action="quiet"
              startIcon={<SettingsRoundedIcon />}
              onClick={onOpenGoal}
              disabled={refreshing}
            >
              Definir meta
            </GoalActionButton>

            <HydrationSummaryBlock>
              <Typography id="hydrationStepLabel" variant="body2" color="text.secondary">
                Passo selecionado: {formatNumber(safeStepMl)} ml
              </Typography>
              <Typography color="text.secondary">
                {formatMl(consumedMl, goalMl)} - {formatNumber(visiblePercent)}% da meta
              </Typography>
            </HydrationSummaryBlock>
          </HydrationActionsRail>
        </HydrationActionsColumn>
      </HydrationLayout>
    </HydrationCard>
  );
}


