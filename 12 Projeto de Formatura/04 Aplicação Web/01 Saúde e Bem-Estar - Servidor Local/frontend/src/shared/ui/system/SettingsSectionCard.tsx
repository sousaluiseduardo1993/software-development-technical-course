import type { ReactNode } from "react";
import { Stack, Typography } from "@mui/material";
import { DataCard } from "@/shared/ui/system/DataCard";
import type { DataCardProps } from "@/shared/ui/system/DataCard";

type SettingsSection = {
  id?: string;
  index?: string;
  label?: string;
};

export type SettingsSectionCardProps = Omit<DataCardProps, "title" | "subtitle" | "actions" | "children"> & {
  section?: SettingsSection | null;
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  sectionClassName?: string;
  contentClassName?: string;
  cardVariant?: DataCardProps["variant"];
};

function buildSectionTitle(section: SettingsSection | null | undefined, title: ReactNode): ReactNode {
  if (title) return title;
  if (!section) return null;

  return (
    <Stack spacing={0.25}>
      {section.index ? (
        <Typography variant="overline" color="text.secondary" className="dashboard-overline">
          {section.index}
        </Typography>
      ) : null}
      <Typography variant="h6">{section.label || "Seção"}</Typography>
    </Stack>
  );
}

export function SettingsSectionCard({
  section = null,
  title = null,
  subtitle = "",
  actions = null,
  children,
  layout = "dashboard-panel",
  density = "standard",
  surface = "card",
  intent = "default",
  slotProps = {},
  sectionClassName = "dashboard-account-section",
  className = "",
  contentClassName = "dashboard-card-content dashboard-card-content--compact",
  cardVariant = undefined,
  ...safeProps
}: SettingsSectionCardProps) {
  const resolvedTitle = buildSectionTitle(section, title);

  if (!section?.id) {
    return (
      <DataCard
        className={className}
        title={resolvedTitle}
        subtitle={subtitle}
        actions={actions}
        layout={layout}
        density={density}
        surface={surface}
        intent={intent}
        slotProps={slotProps}
        variant={cardVariant}
        contentClassName={contentClassName}
        {...safeProps}
      >
        {children}
      </DataCard>
    );
  }

  return (
    <Stack component="section" spacing={1.5} id={section.id} className={sectionClassName}>
      <DataCard
        className={className}
        title={resolvedTitle}
        subtitle={subtitle}
        actions={actions}
        layout={layout}
        density={density}
        surface={surface}
        intent={intent}
        slotProps={slotProps}
        variant={cardVariant}
        contentClassName={contentClassName}
        {...safeProps}
      >
        {children}
      </DataCard>
    </Stack>
  );
}


