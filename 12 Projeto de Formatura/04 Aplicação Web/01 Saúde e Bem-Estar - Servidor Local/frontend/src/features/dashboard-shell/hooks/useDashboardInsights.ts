import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { isSameDay, toDate } from "@/shared/utils/date";
import { agendaEndpoints } from "@/services/endpoints/dashboard/agenda";
import { habitsEndpoints } from "@/services/endpoints/dashboard/habits";
import { hydrationEndpoints } from "@/services/endpoints/dashboard/hydration";
import { mealsEndpoints } from "@/services/endpoints/dashboard/meals";
import { workoutsEndpoints } from "@/services/endpoints/dashboard/workouts";
import { normalizeAgenda } from "@/services/adapters/agendaAdapter";
import { normalizeHabits } from "@/services/adapters/habitsAdapter";
import { normalizeHydration } from "@/services/adapters/hydrationAdapter";
import { normalizeMeals } from "@/services/adapters/mealsAdapter";
import { normalizeWorkouts } from "@/services/adapters/workoutsAdapter";
import { getHydrationProgress } from "@/shared/utils/hydration";
import { queryKeys } from "@/services/api/queryKeys";
import type {
  AgendaModel,
  DashboardInsights,
  DashboardSummary,
  HabitModel,
  MealModel,
  WorkoutModel,
} from "@/types/models";

type HydrationSnapshot = {
  goalMl: number;
  consumedMl: number;
};

const EMPTY_HYDRATION: HydrationSnapshot = { goalMl: 2000, consumedMl: 0 };

const EMPTY_SUMMARY: DashboardSummary = {
  habitsActive: 0,
  mealsToday: 0,
  workoutsToday: 0,
  eventsToday: 0,
  hydrationConsumed: 0,
  hydrationGoal: 2000,
  hydrationProgress: 0,
  hydrationPercentRaw: 0,
  hydrationOverflowMl: 0,
};

function toDateTimeValue(item: AgendaModel): Date | null {
  const raw = `${item.date || ""} ${item.time || ""}`.trim();
  const date = toDate(raw);
  if (date) return date;
  return toDate(item.date);
}

function isUpcomingEvent(item: AgendaModel, date: Date | null, now: Date): boolean {
  if (!date) return false;

  if (item.time) {
    return date.getTime() >= now.getTime();
  }

  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  return date.getTime() >= todayStart.getTime();
}

function compareDatesAsc(left: Date | null, right: Date | null): number {
  const leftTime = left ? left.getTime() : Number.POSITIVE_INFINITY;
  const rightTime = right ? right.getTime() : Number.POSITIVE_INFINITY;
  return leftTime - rightTime;
}

function compareDatesDesc(left: Date | null, right: Date | null): number {
  const leftTime = left ? left.getTime() : Number.NEGATIVE_INFINITY;
  const rightTime = right ? right.getTime() : Number.NEGATIVE_INFINITY;
  return rightTime - leftTime;
}

export function useDashboardInsights(): DashboardInsights {
  const habitsQuery = useQuery({
    queryKey: queryKeys.habits,
    queryFn: habitsEndpoints.list,
  });
  const mealsQuery = useQuery({
    queryKey: queryKeys.meals,
    queryFn: mealsEndpoints.list,
  });
  const workoutsQuery = useQuery({
    queryKey: queryKeys.workouts,
    queryFn: workoutsEndpoints.list,
  });
  const hydrationQuery = useQuery({
    queryKey: queryKeys.hydrationToday,
    queryFn: hydrationEndpoints.getToday,
  });
  const agendaQuery = useQuery({
    queryKey: queryKeys.agenda,
    queryFn: agendaEndpoints.list,
  });

  const loading = [
    habitsQuery.isLoading,
    mealsQuery.isLoading,
    workoutsQuery.isLoading,
    hydrationQuery.isLoading,
    agendaQuery.isLoading,
  ].some(Boolean);
  const refreshing = [
    habitsQuery.isFetching,
    mealsQuery.isFetching,
    workoutsQuery.isFetching,
    hydrationQuery.isFetching,
    agendaQuery.isFetching,
  ].some(Boolean);

  const errorCandidate =
    habitsQuery.error ||
    mealsQuery.error ||
    workoutsQuery.error ||
    hydrationQuery.error ||
    agendaQuery.error;
  const error = errorCandidate instanceof Error ? errorCandidate.message : "";

  const habits = useMemo<HabitModel[]>(() => normalizeHabits(habitsQuery.data || []), [habitsQuery.data]);
  const meals = useMemo<MealModel[]>(() => normalizeMeals(mealsQuery.data || []), [mealsQuery.data]);
  const workouts = useMemo<WorkoutModel[]>(
    () => normalizeWorkouts(workoutsQuery.data || []),
    [workoutsQuery.data]
  );
  const hydration = useMemo(
    () => {
      if (!hydrationQuery.data) return EMPTY_HYDRATION;
      const normalized = normalizeHydration(hydrationQuery.data);
      return {
        goalMl: normalized.goalMl,
        consumedMl: normalized.consumedMl,
      };
    },
    [hydrationQuery.data]
  );
  const agenda = useMemo<AgendaModel[]>(() => normalizeAgenda(agendaQuery.data || []), [agendaQuery.data]);

  const summary = useMemo<DashboardSummary>(() => {
    const mealsToday = meals.filter((item) => isSameDay(item.dateTime)).length;
    const workoutsToday = workouts.filter((item) => isSameDay(item.dateTime)).length;
    const eventsToday = agenda.filter((item) => isSameDay(item.date)).length;
    const hydrationProgress = getHydrationProgress(hydration.consumedMl, hydration.goalMl);

    return {
      habitsActive: habits.filter((item) => item.active).length,
      mealsToday,
      workoutsToday,
      eventsToday,
      hydrationConsumed: hydration.consumedMl,
      hydrationGoal: hydration.goalMl,
      hydrationProgress: hydrationProgress.percentChart,
      hydrationPercentRaw: hydrationProgress.percentRaw,
      hydrationOverflowMl: hydrationProgress.overflowMl,
    };
  }, [agenda, habits, hydration, meals, workouts]);

  const upcomingEvents = useMemo<DashboardInsights["upcomingEvents"]>(() => {
    const now = new Date();

    return [...agenda]
      .map((item) => ({ item, date: toDateTimeValue(item) }))
      .filter((entry) => isUpcomingEvent(entry.item, entry.date, now))
      .sort((left, right) => compareDatesAsc(left.date, right.date))
      .slice(0, 5);
  }, [agenda]);

  const activityTimeline = useMemo<DashboardInsights["activityTimeline"]>(() => {
    const recentMeals = meals
      .map((item) => ({
        kind: "meal" as const,
        title: item.title || "Refeicao",
        date: toDate(item.dateTime),
      }))
      .filter((entry): entry is { kind: "meal"; title: string; date: Date } => Boolean(entry.date))
      .sort((left, right) => compareDatesDesc(left.date, right.date))
      .slice(0, 3)
      .map((entry) => ({
        id: `meal_${entry.date.toISOString()}`,
        title: `Refeicao registrada: ${entry.title}`,
        subtitle: entry.date.toLocaleString("pt-BR"),
        kind: "meal" as const,
        date: entry.date,
      }));

    const recentWorkouts = workouts
      .map((item) => ({
        kind: "workout" as const,
        title: item.type || "Treino",
        date: toDate(item.dateTime),
      }))
      .filter((entry): entry is { kind: "workout"; title: string; date: Date } => Boolean(entry.date))
      .sort((left, right) => compareDatesDesc(left.date, right.date))
      .slice(0, 3)
      .map((entry) => ({
        id: `workout_${entry.date.toISOString()}`,
        title: `Treino registrado: ${entry.title}`,
        subtitle: entry.date.toLocaleString("pt-BR"),
        kind: "workout" as const,
        date: entry.date,
      }));

    const upcomingTimeline = upcomingEvents.slice(0, 3).map(({ item, date }) => ({
      id: `agenda_${item.id}`,
      title: item.title || "Evento",
      subtitle: date ? date.toLocaleString("pt-BR") : "Sem data",
      kind: "agenda" as const,
      date: date || new Date(),
    }));

    const recentTimeline = [...recentMeals, ...recentWorkouts]
      .sort((left, right) => compareDatesDesc(left.date, right.date))
      .slice(0, 4);

    return [...upcomingTimeline, ...recentTimeline];
  }, [meals, workouts, upcomingEvents]);

  return {
    loading,
    refreshing,
    error,
    summary: summary || EMPTY_SUMMARY,
    upcomingEvents,
    activityTimeline,
  };
}
