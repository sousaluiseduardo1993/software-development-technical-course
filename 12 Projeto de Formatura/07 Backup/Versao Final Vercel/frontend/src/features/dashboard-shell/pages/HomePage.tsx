import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { ErrorState, LoadingState, PageShell } from "@/shared/components";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { ROUTES } from "@/shared/navigation/routes";
import { useAuth } from "@/shared/auth/AuthProvider";
import { HomeHydrationQuickActions } from "@/features/dashboard-shell/components/HomeHydrationQuickActions";
import { HomeJourneyCard } from "@/features/dashboard-shell/components/HomeJourneyCard";
import { HomeTipCard } from "@/features/dashboard-shell/components/HomeTipCard";
import { HomeUpcomingEventsCard } from "@/features/dashboard-shell/components/HomeUpcomingEventsCard";
import { ActivityTimelineCard } from "@/shared/ui/dashboard/ActivityTimelineCard";
import { useDashboardActions } from "@/shared/context/DashboardActionsContext";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import { useDashboardInsights } from "@/features/dashboard-shell/hooks/useDashboardInsights";
import { useHydrationTracker } from "@/shared/hooks/useHydrationTracker";
import type { DashboardSummary } from "@/types/models";

const QUICK_WATER_STEP_ML = 250;

function buildTip(summary: DashboardSummary): string {
  if (summary.hydrationProgress < 35) {
    return DASHBOARD_COPY.home.tips.noHydration;
  }

  if (summary.workoutsToday === 0) {
    return DASHBOARD_COPY.home.tips.noWorkout;
  }

  if (summary.eventsToday === 0) {
    return DASHBOARD_COPY.home.tips.noEvents;
  }

  return DASHBOARD_COPY.home.tips.default;
}

function resolveErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function HomePage() {
  const navigate = useNavigate();
  const { notify } = useNotify();
  const { requestCreate } = useDashboardActions();
  const { user } = useAuth();
  const {
    loading,
    error,
    summary,
    upcomingEvents,
    activityTimeline,
  } = useDashboardInsights();
  const { refreshing: hydrationRefreshing, addWater, removeWater } = useHydrationTracker();
  const lastErrorToastRef = useRef("");
  const hydrationConsumed = useMemo(
    () => Math.max(0, Number(summary.hydrationConsumed || 0)),
    [summary.hydrationConsumed]
  );
  const pageTip = useMemo(() => buildTip(summary), [summary]);

  const goToAgendaAndOpenModal = useCallback(() => {
    requestCreate("agenda");
    navigate(ROUTES.agenda);
  }, [navigate, requestCreate]);

  const handleQuickAddWater = useCallback(async () => {
    try {
      await addWater(QUICK_WATER_STEP_ML);
      notify("Hidratação registrada.", "success");
    } catch (actionError) {
      notify(resolveErrorMessage(actionError, "Falha ao registrar consumo de água."), "error");
    }
  }, [addWater, notify]);

  const handleQuickRemoveWater = useCallback(async () => {
    try {
      await removeWater(QUICK_WATER_STEP_ML);
      notify("Consumo ajustado.", "success");
    } catch (actionError) {
      notify(resolveErrorMessage(actionError, "Falha ao ajustar consumo de água."), "error");
    }
  }, [notify, removeWater]);

  useEffect(() => {
    const nextError = String(error || "").trim();
    if (!nextError) {
      lastErrorToastRef.current = "";
      return;
    }
    if (lastErrorToastRef.current === nextError) return;
    lastErrorToastRef.current = nextError;
    notify(nextError, "error");
  }, [error, notify]);

  return (
    <PageShell id="view-home" ariaLabel={DASHBOARD_COPY.layout.routeTitles.home} layout="dashboard-page">
      {loading ? (
        <LoadingState
          label="Carregando seu painel..."
          variant="skeleton"
          skeletonRows={4}
          surface="page"
        />
      ) : (
        <>
          {error ? (
            <ErrorState
              title="Alguns dados do painel não puderam ser carregados"
              description={error}
              surface="page"
            />
          ) : null}

      <HomeJourneyCard
        user={user}
        summary={summary}
        quickHydrationActions={
          <HomeHydrationQuickActions
            stepMl={QUICK_WATER_STEP_ML}
            refreshing={hydrationRefreshing}
            canRemove={hydrationConsumed > 0}
            onAddWater={handleQuickAddWater}
            onRemoveWater={handleQuickRemoveWater}
          />
        }
      />

      <HomeUpcomingEventsCard upcomingEvents={upcomingEvents} onAddAgenda={goToAgendaAndOpenModal} />
      <HomeTipCard tip={pageTip} />

      <ActivityTimelineCard
        title="Atividade recente"
        items={activityTimeline}
        emptyText="Sem atividades recentes para exibir."
      />
        </>
      )}
    </PageShell>
  );
}
