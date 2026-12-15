import AddRoundedIcon from "@/shared/ui/icons/AddRounded";
import CloseRoundedIcon from "@/shared/ui/icons/CloseRounded";
import CalendarMonthRoundedIcon from "@/shared/ui/icons/CalendarMonthRounded";
import DeleteOutlineRoundedIcon from "@/shared/ui/icons/DeleteOutlineRounded";
import FitnessCenterRoundedIcon from "@/shared/ui/icons/FitnessCenterRounded";
import RestaurantRoundedIcon from "@/shared/ui/icons/RestaurantRounded";
import SelfImprovementRoundedIcon from "@/shared/ui/icons/SelfImprovementRounded";
import { SpeedDial, SpeedDialAction, SpeedDialIcon } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import type { ReactNode } from "react";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";

type DashboardSectionKey = keyof typeof DASHBOARD_COPY.layout.routeTitles;
type QuickAddSection = "habits" | "meals" | "workouts" | "agenda";

type DashboardSpeedDialActionsProps = {
  isMobileNav: boolean;
  sectionKey: DashboardSectionKey;
  onQuickAdd: (section: QuickAddSection) => void;
  onQuickDelete: () => void;
};

type SpeedDialActionConfig = {
  key: string;
  icon: ReactNode;
  name: string;
  onClick: () => void;
  disabled?: boolean;
};

const DELETE_ENABLED_SECTIONS = new Set<DashboardSectionKey>([
  "habits",
  "meals",
  "workouts",
  "agenda",
]);

const DashboardSpeedDial = styled(SpeedDial)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  "& .MuiFab-primary:focus-visible, & .MuiSpeedDialAction-fab:focus-visible": {
    outline: 0,
    boxShadow: "var(--dash-focus-ring), var(--dash-focus-ring-soft)",
  },
}));

export function DashboardSpeedDialActions({
  isMobileNav,
  sectionKey,
  onQuickAdd,
  onQuickDelete,
}: DashboardSpeedDialActionsProps) {
  if (!isMobileNav) return null;

  const actions: SpeedDialActionConfig[] = [
    {
      key: "habits",
      icon: <SelfImprovementRoundedIcon />,
      name: DASHBOARD_COPY.layout.speedDial.habit,
      onClick: () => onQuickAdd("habits"),
    },
    {
      key: "meals",
      icon: <RestaurantRoundedIcon />,
      name: DASHBOARD_COPY.layout.speedDial.meal,
      onClick: () => onQuickAdd("meals"),
    },
    {
      key: "workouts",
      icon: <FitnessCenterRoundedIcon />,
      name: DASHBOARD_COPY.layout.speedDial.workout,
      onClick: () => onQuickAdd("workouts"),
    },
    {
      key: "agenda",
      icon: <CalendarMonthRoundedIcon />,
      name: DASHBOARD_COPY.layout.speedDial.event,
      onClick: () => onQuickAdd("agenda"),
    },
    {
      key: "delete",
      icon: <DeleteOutlineRoundedIcon />,
      name: DASHBOARD_COPY.layout.removeSelected,
      disabled: !DELETE_ENABLED_SECTIONS.has(sectionKey),
      onClick: onQuickDelete,
    },
  ];

  return (
    <DashboardSpeedDial
      id="dashboard-speed-dial-actions"
      ariaLabel={DASHBOARD_COPY.layout.speedDial.ariaLabel}
      className="dashboard-speed-dial"
      icon={<SpeedDialIcon icon={<AddRoundedIcon />} openIcon={<CloseRoundedIcon />} />}
      FabProps={{
        color: "primary",
        "aria-controls": "dashboard-speed-dial-actions",
      }}
    >
      {actions.map((action) => (
        <SpeedDialAction
          id={`speedDialAction_${action.key}`}
          key={action.key}
          icon={action.icon}
          tooltipTitle={action.name}
          tooltipOpen
          onClick={action.onClick}
          FabProps={{ disabled: Boolean(action.disabled) }}
        />
      ))}
    </DashboardSpeedDial>
  );
}

