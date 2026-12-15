import { AppCard, AppStack } from "@/shared/components";
import type { ReactElement } from "react";
import TipsAndUpdatesRoundedIcon from "@/shared/ui/icons/TipsAndUpdatesRounded";
import { Chip, Typography } from "@/shared/ui/mui";
type HomeTipCardProps = {
  tip: string;
};

export function HomeTipCard({ tip }: HomeTipCardProps): ReactElement {
  return (
    <AppCard
      className="dashboard-home-section-card dashboard-home-tip-card"
      layout="dashboard-panel"
      ariaLabelledBy="aiTipTitle"
      title={
        <AppStack direction="row" alignItems="center" justifyContent="space-between">
          <Typography id="aiTipTitle" variant="h6">
            Dica do dia
          </Typography>
          <Chip icon={<TipsAndUpdatesRoundedIcon />} label="Rotação diária" size="small" />
        </AppStack>
      }
    >
      <Typography id="aiTip" color="text.secondary">
        {tip}
      </Typography>
    </AppCard>
  );
}
