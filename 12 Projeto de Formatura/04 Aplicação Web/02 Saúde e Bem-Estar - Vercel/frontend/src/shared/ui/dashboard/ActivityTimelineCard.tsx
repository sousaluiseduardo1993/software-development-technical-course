import type { ReactElement } from "react";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import FitnessCenterRoundedIcon from "@mui/icons-material/FitnessCenterRounded";
import RestaurantRoundedIcon from "@mui/icons-material/RestaurantRounded";
import { Typography } from "@mui/material";
import { AppStack, EmptyState } from "@/shared/components";
import Timeline from "@mui/lab/Timeline";
import TimelineConnector from "@mui/lab/TimelineConnector";
import TimelineContent from "@mui/lab/TimelineContent";
import TimelineDot from "@mui/lab/TimelineDot";
import TimelineItem from "@mui/lab/TimelineItem";
import TimelineSeparator from "@mui/lab/TimelineSeparator";
import { DataCard } from "@/shared/ui/system";

type TimelineKind = "meal" | "workout" | "agenda";

type TimelineCardItem = {
  id: string;
  title: string;
  subtitle: string;
  kind: TimelineKind;
};

type ActivityTimelineCardProps = {
  title: string;
  items: TimelineCardItem[];
  emptyText: string;
};

function getTimelineAppearance(kind: TimelineKind): {
  color: "primary" | "secondary" | "success";
  icon: ReactElement;
} {
  if (kind === "meal") {
    return {
      color: "secondary",
      icon: <RestaurantRoundedIcon fontSize="small" />,
    };
  }

  if (kind === "workout") {
    return {
      color: "success",
      icon: <FitnessCenterRoundedIcon fontSize="small" />,
    };
  }

  return {
    color: "primary",
    icon: <EventRoundedIcon fontSize="small" />,
  };
}

export function ActivityTimelineCard({
  title,
  items,
  emptyText,
}: ActivityTimelineCardProps): ReactElement {
  return (
    <DataCard
      layout="dashboard-panel"
      className="dashboard-home-section-card"
      contentClassName="dashboard-card-content dashboard-card-content--compact"
      title={title}
    >
      {items?.length ? (
        <Timeline className="dashboard-timeline">
          {items.map((item, index) => {
            const appearance = getTimelineAppearance(item.kind);
            return (
              <TimelineItem key={item.id || `${item.title}-${index}`}>
                <TimelineSeparator>
                  <TimelineDot color={appearance.color}>{appearance.icon}</TimelineDot>
                  {index !== items.length - 1 ? <TimelineConnector /> : null}
                </TimelineSeparator>
                <TimelineContent className="dashboard-timeline-content">
                  <AppStack spacing={0.25}>
                    <Typography fontWeight={700}>{item.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.subtitle}
                    </Typography>
                  </AppStack>
                </TimelineContent>
              </TimelineItem>
            );
          })}
        </Timeline>
      ) : (
        <EmptyState
          title="Nenhuma atividade recente"
          description={emptyText}
          className="dashboard-home-empty-state"
          density="compact"
          surface="card"
        />
      )}
    </DataCard>
  );
}
