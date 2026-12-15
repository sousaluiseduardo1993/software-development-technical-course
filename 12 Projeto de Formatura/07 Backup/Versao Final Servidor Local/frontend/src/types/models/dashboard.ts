export type DashboardSummary = {
  habitsActive: number;
  mealsToday: number;
  workoutsToday: number;
  eventsToday: number;
  hydrationConsumed: number;
  hydrationGoal: number;
  hydrationProgress: number;
  hydrationPercentRaw: number;
  hydrationOverflowMl: number;
};

export type DashboardAgendaEvent = {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  raw?: unknown;
};

export type DashboardTimelineKind = "meal" | "workout" | "agenda";

export type DashboardTimelineItem = {
  id: string;
  title: string;
  subtitle: string;
  kind: DashboardTimelineKind;
  date: Date;
};

export type DashboardInsights = {
  loading: boolean;
  refreshing: boolean;
  error: string;
  summary: DashboardSummary;
  upcomingEvents: Array<{
    item: DashboardAgendaEvent;
    date: Date | null;
  }>;
  activityTimeline: DashboardTimelineItem[];
};
