import type { ReactElement } from "react";
import AddRoundedIcon from "@/shared/ui/icons/AddRounded";
import DeleteOutlineRoundedIcon from "@/shared/ui/icons/DeleteOutlineRounded";
import ExpandLessRoundedIcon from "@/shared/ui/icons/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@/shared/ui/icons/ExpandMoreRounded";
import { Collapse, Grid, IconButton, useMediaQuery, useTheme } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { useEffect, useId, useState } from "react";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import { dashboardQuickActionsToggleSx } from "@/features/dashboard-shell/components/dashboardStyleUtils";
import { AppButton, AppCard } from "@/shared/components";
import { getAppTokens } from "@/theme/runtime";

type QuickAddTarget = "habits" | "meals" | "workouts" | "agenda";

type DashboardQuickActionsCardProps = {
  onQuickAdd: (target: QuickAddTarget) => void;
  onQuickDelete: () => void;
  collapsibleOnTinyScreens?: boolean;
};

const QuickActionsToggleButton = styled(IconButton)(dashboardQuickActionsToggleSx);

export function DashboardQuickActionsCard({
  onQuickAdd,
  onQuickDelete,
  collapsibleOnTinyScreens = false,
}: DashboardQuickActionsCardProps): ReactElement {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const isTinyScreen = useMediaQuery(tokens.responsive.dashboardQuickActionsTinyQuery);
  const shouldCollapse = collapsibleOnTinyScreens && isTinyScreen;
  const [collapsed, setCollapsed] = useState(shouldCollapse);
  const panelId = useId();

  useEffect(() => {
    setCollapsed(shouldCollapse);
  }, [shouldCollapse]);

  function toggleCollapsed() {
    setCollapsed((current) => !current);
  }

  return (
    <AppCard
      className="dashboard-card dashboard-quick-actions-card"
      layout="dashboard-panel"
      title={DASHBOARD_COPY.layout.quickActions.title}
      subtitle={DASHBOARD_COPY.layout.quickActions.subtitle}
      actions={
        shouldCollapse ? (
          <QuickActionsToggleButton
            id="quickActionsToggle"
            aria-controls={panelId}
            aria-expanded={collapsed ? "false" : "true"}
            aria-label={collapsed ? "Expandir ações rápidas" : "Recolher ações rápidas"}
            onClick={toggleCollapsed}
            className="dashboard-quick-actions-toggle"
          >
            {collapsed ? <ExpandMoreRoundedIcon /> : <ExpandLessRoundedIcon />}
          </QuickActionsToggleButton>
        ) : null
      }
    >
      <Collapse id={panelId} in={!collapsed} timeout={140} unmountOnExit={shouldCollapse}>
        <Grid container spacing={1.25}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <AppButton
              id="quickAddHabit"
              fullWidth
              action="primary"
              startIcon={<AddRoundedIcon />}
              onClick={() => onQuickAdd("habits")}
            >
              {DASHBOARD_COPY.layout.quickActions.habit}
            </AppButton>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AppButton
              id="quickAddMeal"
              fullWidth
              action="secondary"
              startIcon={<AddRoundedIcon />}
              onClick={() => onQuickAdd("meals")}
            >
              {DASHBOARD_COPY.layout.quickActions.meal}
            </AppButton>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AppButton
              id="quickAddWorkout"
              fullWidth
              action="secondary"
              startIcon={<AddRoundedIcon />}
              onClick={() => onQuickAdd("workouts")}
            >
              {DASHBOARD_COPY.layout.quickActions.workout}
            </AppButton>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <AppButton
              id="quickAddAgenda"
              fullWidth
              action="secondary"
              startIcon={<AddRoundedIcon />}
              onClick={() => onQuickAdd("agenda")}
            >
              {DASHBOARD_COPY.layout.quickActions.event}
            </AppButton>
          </Grid>

          <Grid size={12}>
            <AppButton
              id="quickDeleteSelected"
              fullWidth
              action="destructive"
              startIcon={<DeleteOutlineRoundedIcon />}
              title={DASHBOARD_COPY.layout.removeSelected}
              onClick={onQuickDelete}
            >
              {DASHBOARD_COPY.layout.removeSelected}
            </AppButton>
          </Grid>
        </Grid>
      </Collapse>
    </AppCard>
  );
}
