import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { styled } from "@/shared/ui/mui/styles";
import { HydrationGoalModal } from "@/features/hydration/components/HydrationGoalModal";
import { HydrationStatusCard } from "@/features/hydration/components/HydrationStatusCard";
import { AppBox, PageShell } from "@/shared/components";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useAsyncActionController } from "@/shared/hooks/useAsyncActionController";
import { useHydrationTracker } from "@/shared/hooks/useHydrationTracker";
import { getHydrationProgress } from "@/shared/utils/hydration";

const HydrationPageContent = styled(AppBox)(({ theme }) => ({
  width: "100%",
  minWidth: 0,
  maxWidth: "1180px",
  marginInline: "auto",
  display: "grid",
  gap: theme.spacing(1.5),
  paddingInline: theme.spacing(2),
  [theme.breakpoints.down("sm")]: {
    paddingInline: theme.spacing(1),
  },
}));

const HydrationCardShell = styled(AppBox)({
  width: "100%",
  minWidth: 0,
  marginInline: "auto",
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-start",
});

export function HydrationPage() {
  const { state, loading, refreshing, error, addWater, removeWater, updateGoal } =
    useHydrationTracker();
  const { notify } = useNotify();
  const { run, error: actionError } = useAsyncActionController({ notify });
  const lastErrorToastRef = useRef("");

  const [goalOpen, setGoalOpen] = useState(false);
  const [goalValue, setGoalValue] = useState(2000);
  const [stepMl, setStepMl] = useState(250);

  useEffect(() => {
    if (state?.goalMl) {
      setGoalValue(state.goalMl);
    }
  }, [state?.goalMl]);

  const consumedMl = useMemo(() => Math.max(0, Number(state?.consumedMl || 0)), [state?.consumedMl]);
  const goalMl = useMemo(() => Number(state?.goalMl || 2000), [state?.goalMl]);
  const hydrationProgress = useMemo(
    () => getHydrationProgress(consumedMl, goalMl),
    [consumedMl, goalMl]
  );
  const combinedError = String(actionError || error || "").trim();

  useEffect(() => {
    if (!combinedError) {
      lastErrorToastRef.current = "";
      return;
    }
    if (lastErrorToastRef.current === combinedError) return;
    lastErrorToastRef.current = combinedError;
    notify(combinedError, "error");
  }, [combinedError, notify]);

  async function onAddWater() {
    await run(() => addWater(stepMl), {
      successMessage: "Hidratação registrada.",
      silentErrorToast: true,
    });
  }

  async function onRemoveWater() {
    await run(() => removeWater(stepMl), {
      successMessage: "Consumo ajustado.",
      silentErrorToast: true,
    });
  }

  function onChangeStep(nextStep: number) {
    const parsedStep = Number(nextStep);
    setStepMl(Number.isFinite(parsedStep) && parsedStep > 0 ? parsedStep : 250);
  }

  async function onSaveGoal(event: Pick<FormEvent, "preventDefault">) {
    event.preventDefault();

    const value = Number(goalValue || 0);
    if (!value || value < 500) {
      notify("Informe uma meta válida.", "error");
      return;
    }

    const result = await run(() => updateGoal(value), {
      successMessage: "Meta atualizada.",
      silentErrorToast: true,
    });
    if (result.ok) {
      setGoalOpen(false);
    }
  }

  return (
    <PageShell
      id="view-hydration"
      ariaLabel="Hidratação"
      layout="dashboard-page"
      className="dashboard-view-hydration"
    >
      <HydrationPageContent data-testid="hydration-page-content">
        <HydrationCardShell data-testid="hydration-card-shell">
          <HydrationStatusCard
            consumedMl={consumedMl}
            goalMl={goalMl}
            percentRaw={hydrationProgress.percentRaw}
            progressPercent={hydrationProgress.percentChart}
            overflowMl={hydrationProgress.overflowMl}
            stepMl={stepMl}
            loading={loading}
            refreshing={refreshing}
            error={combinedError}
            onAddWater={onAddWater}
            onRemoveWater={onRemoveWater}
            onStepChange={onChangeStep}
            onOpenGoal={() => setGoalOpen(true)}
          />
        </HydrationCardShell>
      </HydrationPageContent>

      <HydrationGoalModal
        open={goalOpen}
        goalValue={goalValue}
        refreshing={refreshing}
        onClose={() => setGoalOpen(false)}
        onSubmit={onSaveGoal}
        onGoalValueChange={setGoalValue}
      />
    </PageShell>
  );
}
