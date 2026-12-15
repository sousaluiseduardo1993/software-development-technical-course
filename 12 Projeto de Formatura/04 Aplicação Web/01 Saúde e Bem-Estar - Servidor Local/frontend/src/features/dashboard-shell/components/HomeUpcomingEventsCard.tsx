import AddRoundedIcon from "@/shared/ui/icons/AddRounded";
import { Chip, Typography } from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { EntityListRoot } from "@/shared/ui/dashboard/EntityListRoot";
import { AppBox, AppButton, AppCard, AppStack, EmptyState } from "@/shared/components";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import { formatDate, formatTime } from "@/shared/utils/date";
import type { DashboardAgendaEvent, DashboardInsights } from "@/types/models";

type HomeUpcomingEventsCardProps = {
  upcomingEvents: DashboardInsights["upcomingEvents"];
  onAddAgenda: () => void;
};

function buildEventDetails(item: DashboardAgendaEvent, date: Date | null): string {
  const details: string[] = [];
  const timeLabel = formatTime(date);

  if (timeLabel) details.push(timeLabel);
  if (item.description) details.push(item.description);
  if (!details.length) return DASHBOARD_COPY.common.noDetails;

  return details.join(" - ");
}

const UpcomingEventItem = styled(AppBox)({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  paddingInline: "var(--dash-space-sm)",
  paddingBlock: "var(--dash-space-xs)",
  gap: "var(--dash-space-xs)",
});

export function HomeUpcomingEventsCard({
  upcomingEvents,
  onAddAgenda,
}: HomeUpcomingEventsCardProps) {
  return (
    <AppCard
      className="dashboard-home-section-card"
      layout="dashboard-panel"
      title={
        <AppStack spacing={0.5}>
          <Typography id="upcomingHeading" variant="h6">
            Próximos eventos
          </Typography>
          <Typography id="upcomingSubtitle" variant="body2" color="text.secondary">
            Mostrando os próximos compromissos da sua agenda.
          </Typography>
        </AppStack>
      }
      actions={
        <AppButton
          id="homeAddAgenda"
          type="button"
          action="secondary"
          startIcon={<AddRoundedIcon />}
          onClick={onAddAgenda}
        >
          Evento
        </AppButton>
      }
      ariaLabelledBy="upcomingHeading"
    >
      <EntityListRoot id="upcomingList" variant="mini" ariaLive="polite">
        {upcomingEvents.map(({ item, date }) => (
          <UpcomingEventItem key={item.id} component="li" className="dashboard-row-card">
            <AppBox>
              <Typography fontWeight={700}>{item.title || "Evento sem título"}</Typography>
              <Typography variant="body2" color="text.secondary">
                {buildEventDetails(item, date)}
              </Typography>
            </AppBox>
            <Chip label={formatDate(date) || "Sem data"} />
          </UpcomingEventItem>
        ))}
      </EntityListRoot>

      {!upcomingEvents.length ? (
        <EmptyState
          title="Agenda livre por enquanto"
          description="Crie um compromisso para proteger sua rotina e manter o dia organizado."
          className="dashboard-home-empty-state"
          density="compact"
          surface="card"
        />
      ) : null}
    </AppCard>
  );
}


