import { styled } from "@/shared/ui/mui/styles";
import { AppCard, AppBox, AppStack } from "@/shared/components";
import type { ReactNode } from "react";
import { Divider, Grid, LinearProgress, Typography } from "@/shared/ui/mui";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import { formatMl, formatNumber } from "@/shared/utils/format";
import type { DashboardSummary } from "@/types/models";

const JourneyIntroStack = styled(AppStack)({
  maxWidth: "min(100%, 72ch)",
});

const MetricProgress = styled(LinearProgress)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const MetricSecondaryValue = styled(Typography)({
  fontSize: "0.82rem",
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
});

type MetricCardProps = {
  label: ReactNode;
  value: ReactNode;
  progress?: number | null;
  highlighted?: boolean;
  secondaryValue?: ReactNode;
};

function MetricCard({
  label,
  value,
  progress = null,
  highlighted = false,
  secondaryValue = "",
}: MetricCardProps) {
  return (
    <AppCard
      layout="dashboard-kpi"
      className={highlighted ? "dashboard-kpi-card dashboard-kpi-card--highlighted" : "dashboard-kpi-card"}
      title={<Typography variant="caption" color="text.secondary">{label}</Typography>}
      contentClassName="dashboard-card-content dashboard-card-content--compact"
    >
      <Typography variant={highlighted ? "h6" : "h5"} fontWeight={800}>
        {value}
      </Typography>
      {typeof progress === "number" ? (
        <MetricProgress
          variant="determinate"
          value={progress}
          aria-label={`${String(label)}: ${formatNumber(progress)}%`}
          className="dashboard-progress"
        />
      ) : null}
      {secondaryValue ? (
        <MetricSecondaryValue variant="caption" color="text.secondary">
          {secondaryValue}
        </MetricSecondaryValue>
      ) : null}
    </AppCard>
  );
}

type HomeJourneyUser = {
  name?: string;
  nome?: string;
};

function getFirstName(user: HomeJourneyUser | null | undefined): string {
  return user?.name?.split(" ")[0] || user?.nome?.split(" ")[0] || DASHBOARD_COPY.common.userFallback;
}

type HomeJourneyCardProps = {
  user?: HomeJourneyUser | null;
  summary: DashboardSummary;
  quickHydrationActions?: ReactNode;
};

export function HomeJourneyCard({
  user,
  summary,
  quickHydrationActions = null,
}: HomeJourneyCardProps) {
  return (
    <AppCard
      id="journeyCard"
      role="region"
      layout="dashboard-panel"
      ariaLabelledBy="journeyTitle"
      className="dashboard-card dashboard-home-journey-card"
      contentClassName="dashboard-card-content"
    >
      <AppBox className="dashboard-home-journey-top">
        <JourneyIntroStack spacing={0.5} className="dashboard-home-journey-intro">
          <Typography variant="overline" color="text.secondary" className="dashboard-overline">
            Bem-vindo, {getFirstName(user)}
          </Typography>
          <Typography id="journeyTitle" variant="h4">
            {DASHBOARD_COPY.home.journeyTitle}
          </Typography>
          <Typography color="text.secondary">{DASHBOARD_COPY.home.journeyDescription}</Typography>
        </JourneyIntroStack>

        {quickHydrationActions ? (
          <AppBox className="dashboard-home-hydration-quick-slot">{quickHydrationActions}</AppBox>
        ) : null}
      </AppBox>

      <Divider />

      <AppStack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          {DASHBOARD_COPY.home.quickSignals}
        </Typography>

        <Grid container rowSpacing={1.25} columnSpacing={1.25} aria-live="polite">
          <Grid size={{ xs: 12, sm: 6, lg: 6 }}>
            <MetricCard label={DASHBOARD_COPY.home.labels.habitsActive} value={summary.habitsActive} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, lg: 6 }}>
            <MetricCard
              label={DASHBOARD_COPY.home.labels.hydration}
              value={formatMl(summary.hydrationConsumed, summary.hydrationGoal)}
              progress={summary.hydrationProgress}
              secondaryValue={`Progresso real: ${formatNumber(summary.hydrationPercentRaw)}%`}
              highlighted
            />
          </Grid>
        </Grid>
      </AppStack>

      <AppStack spacing={1}>
        <Typography variant="body2" color="text.secondary">
          {DASHBOARD_COPY.home.dailyOverview}
        </Typography>

        <Grid container rowSpacing={1.25} columnSpacing={1.25} aria-live="polite">
          <Grid size={{ xs: 12, sm: 4, lg: 4 }}>
            <MetricCard label={DASHBOARD_COPY.home.labels.meals} value={summary.mealsToday} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, lg: 4 }}>
            <MetricCard label={DASHBOARD_COPY.home.labels.workouts} value={summary.workoutsToday} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, lg: 4 }}>
            <MetricCard label={DASHBOARD_COPY.home.labels.events} value={summary.eventsToday} />
          </Grid>
        </Grid>
      </AppStack>
    </AppCard>
  );
}

