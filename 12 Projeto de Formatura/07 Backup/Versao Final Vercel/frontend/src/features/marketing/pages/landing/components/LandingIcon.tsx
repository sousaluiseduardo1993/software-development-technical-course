import type { SvgIconProps } from "@/shared/ui/mui";
import {
  CalendarMonthRoundedIcon,
  DoneAllRoundedIcon,
  FitnessCenterRoundedIcon,
  LocalDrinkRoundedIcon,
  RestaurantRoundedIcon,
  SelfImprovementRoundedIcon,
  TipsAndUpdatesRoundedIcon,
} from "@/shared/ui/icons";
import type { LandingIconKey } from "@/features/marketing/pages/landing/landingContent";

const LANDING_ICONS = {
  agenda: CalendarMonthRoundedIcon,
  habits: DoneAllRoundedIcon,
  hydration: LocalDrinkRoundedIcon,
  integrated: SelfImprovementRoundedIcon,
  meals: RestaurantRoundedIcon,
  progress: TipsAndUpdatesRoundedIcon,
  workouts: FitnessCenterRoundedIcon,
} as const;

type LandingIconProps = SvgIconProps & {
  icon: LandingIconKey;
};

export function LandingIcon({ icon, ...props }: LandingIconProps) {
  const Icon = LANDING_ICONS[icon];
  return <Icon {...props} />;
}
