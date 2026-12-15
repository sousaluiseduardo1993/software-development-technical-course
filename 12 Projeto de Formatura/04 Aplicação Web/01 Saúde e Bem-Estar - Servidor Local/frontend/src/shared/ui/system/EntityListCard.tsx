import { useMemo } from "react";
import type { JSX, ReactNode } from "react";
import type { GridRowId, GridValidRowModel } from "@mui/x-data-grid";
import { ActionBar } from "@/shared/ui/system/ActionBar";
import type { ActionBarProps } from "@/shared/ui/system/ActionBar";
import { DataCard } from "@/shared/ui/system/DataCard";
import type { DataCardProps } from "@/shared/ui/system/DataCard";
import { FilterBar } from "@/shared/ui/system/FilterBar";
import type { FilterBarProps } from "@/shared/ui/system/FilterBar";
import { ResponsiveTable } from "@/shared/ui/system/ResponsiveTable";
import type { ResponsiveTableProps } from "@/shared/ui/system/ResponsiveTable";
import { composeClassName } from "@/shared/ui/system/contracts";

type RenderContent = (() => ReactNode) | ReactNode | ReactNode[] | null;
const ENTITY_LIST_ACTION_BAR_CLASS = "dashboard-entity-card-actions";
const DEFAULT_ENTITY_LIST_ACTION_BAR_PROPS: Partial<ActionBarProps> = {
  direction: "row",
  layout: "inline",
  className: ENTITY_LIST_ACTION_BAR_CLASS,
};

export type EntityListCardProps<
  TRow extends GridValidRowModel = GridValidRowModel,
  TRowId extends GridRowId = GridRowId
> = Omit<DataCardProps, "actions" | "toolbar" | "children"> & {
  actions?: RenderContent;
  filters?: RenderContent;
  actionBarProps?: Partial<ActionBarProps>;
  filterBarProps?: Partial<FilterBarProps>;
  table?: ResponsiveTableProps<TRow, TRowId> | null;
  children?: ReactNode;
};

function resolveActionBarProps(actionBarProps: Partial<ActionBarProps> = {}): Partial<ActionBarProps> {
  const { className = "", ...rest } = actionBarProps;

  return {
    ...DEFAULT_ENTITY_LIST_ACTION_BAR_PROPS,
    ...rest,
    className: composeClassName(ENTITY_LIST_ACTION_BAR_CLASS, className),
  };
}

function renderActions(actions: RenderContent, actionBarProps: Partial<ActionBarProps> = {}): ReactNode {
  if (!actions) return null;
  if (typeof actions === "function") return actions();
  if (Array.isArray(actions)) {
    return <ActionBar {...resolveActionBarProps(actionBarProps)}>{actions}</ActionBar>;
  }
  return actions;
}

function renderFilters(filters: RenderContent, filterBarProps: Partial<FilterBarProps> = {}): ReactNode {
  if (!filters) return null;
  if (typeof filters === "function") return filters();
  if (Array.isArray(filters)) {
    return <FilterBar {...filterBarProps}>{filters}</FilterBar>;
  }
  return filters;
}

export function EntityListCard<
  TRow extends GridValidRowModel = GridValidRowModel,
  TRowId extends GridRowId = GridRowId
>({
  title,
  titleId,
  subtitle,
  error = "",
  actions = null,
  filters = null,
  actionBarProps = {},
  filterBarProps = {},
  table = null,
  children = null,
  className = "",
  layout = "dashboard-panel",
  density = "standard",
  surface = "card",
  intent = "default",
  slotProps = {},
  contentClassName = "dashboard-card-content",
  ...props
}: EntityListCardProps<TRow, TRowId>): JSX.Element {
  const resolvedActions = useMemo(() => renderActions(actions, actionBarProps), [actionBarProps, actions]);
  const resolvedToolbar = useMemo(() => renderFilters(filters, filterBarProps), [filterBarProps, filters]);

  return (
    <DataCard
      className={composeClassName("dashboard-entity-list-card", className)}
      title={title}
      {...(titleId ? { titleId } : {})}
      subtitle={subtitle}
      actions={resolvedActions}
      toolbar={resolvedToolbar}
      error={error}
      layout={layout}
      density={density}
      surface={surface}
      intent={intent}
      slotProps={slotProps}
      contentClassName={contentClassName}
      {...props}
    >
      {table ? (
        <ResponsiveTable
          {...table}
          density={density}
          intent={intent}
          stateSurface="table"
        />
      ) : (
        children
      )}
    </DataCard>
  );
}
