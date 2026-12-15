import type { ChangeEvent, MouseEvent, ReactNode } from "react";
import { Card, CardContent, Checkbox, Stack, Typography } from "@mui/material";
import type { CardContentProps, CardProps, CheckboxProps, StackProps, TypographyProps } from "@mui/material";
import type { UiDensity, UiIntent, UiSurface } from "@/shared/types/uiSystemContracts";
import { ActionButton } from "@/shared/ui/system/ActionButton";
import {
  composeClassName,
  resolveDensity,
  resolveIntent,
  resolveSurface,
  stripVisualSlotProps,
  toSxArray,
} from "@/shared/ui/system/contracts";

export type SelectableMobileAction = {
  key: string;
  label: ReactNode;
  action?: "primary" | "secondary" | "destructive" | "quiet" | (string & {});
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

type SelectableMobileRowCardSlotProps = {
  root?: Omit<CardProps, "children">;
  content?: Omit<CardContentProps, "children">;
  checkbox?: Partial<CheckboxProps>;
  title?: Partial<TypographyProps>;
  subtitle?: Partial<TypographyProps>;
  meta?: Partial<TypographyProps>;
  actions?: Omit<StackProps, "children">;
};

export type SelectableMobileRowCardProps = Omit<CardProps, "children" | "title" | "className"> & {
  selected?: boolean;
  onToggleSelected?: (checked: boolean) => void;
  selectionLabel?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode | SelectableMobileAction[];
  disabled?: boolean;
  selectOnCardClick?: boolean;
  density?: UiDensity;
  surface?: UiSurface;
  intent?: UiIntent;
  slotProps?: SelectableMobileRowCardSlotProps;
  className?: string;
  contentClassName?: string;
  layout?: string;
};

function renderActionButton(action: SelectableMobileAction, disabled: boolean): ReactNode {
  return (
    <ActionButton
      key={action.key}
      type="button"
      action={(action.action as "primary" | "secondary" | "destructive" | "quiet" | undefined) || "quiet"}
      size="small"
      startIcon={action.icon}
      onClick={action.onClick}
      disabled={disabled || Boolean(action.disabled)}
    >
      {action.label}
    </ActionButton>
  );
}

export function SelectableMobileRowCard({
  selected = false,
  onToggleSelected,
  selectionLabel = "Selecionar item",
  title,
  subtitle = "",
  meta = null,
  actions = null,
  disabled = false,
  selectOnCardClick = false,
  density = "standard",
  surface = "card",
  intent = "default",
  slotProps = {},
  className = "dashboard-card dashboard-row-card",
  contentClassName = "dashboard-mobile-card-content",
  layout = "dashboard-panel",
  ...props
}: SelectableMobileRowCardProps) {
  const resolvedDensity = resolveDensity(density);
  const resolvedSurface = resolveSurface(surface, "card");
  const resolvedIntent = resolveIntent(intent);
  const rootSlotProps = slotProps.root ?? {};
  const contentSlotProps = slotProps.content ?? {};
  const checkboxSlotProps = stripVisualSlotProps(slotProps.checkbox ?? {}) as Partial<CheckboxProps>;
  const titleSlotProps = stripVisualSlotProps(slotProps.title ?? {}) as Partial<TypographyProps>;
  const subtitleSlotProps = stripVisualSlotProps(slotProps.subtitle ?? {}) as Partial<TypographyProps>;
  const metaSlotProps = stripVisualSlotProps(slotProps.meta ?? {}) as Partial<TypographyProps>;
  const actionsSlotProps = slotProps.actions ?? {};
  const rootRestProps = stripVisualSlotProps(rootSlotProps) as Omit<CardProps, "children">;
  const contentRootRestProps = stripVisualSlotProps(contentSlotProps) as Omit<CardContentProps, "children">;
  const actionsRestProps = stripVisualSlotProps(actionsSlotProps) as Omit<StackProps, "children">;

  const resolvedActions = Array.isArray(actions)
    ? actions.map((action) => renderActionButton(action, disabled))
    : actions;

  const handleCardClick = (event: MouseEvent<HTMLDivElement>): void => {
    props.onClick?.(event);
    if (event.defaultPrevented || disabled || !selectOnCardClick) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, [role='button']")) return;
    onToggleSelected?.(true);
  };

  return (
    <Card
      className={composeClassName(
        className,
        selected ? "dashboard-row-card--selected" : "",
        `app-density-${resolvedDensity}`,
        `app-surface-${resolvedSurface}`,
        `app-intent-${resolvedIntent}`
      )}
      data-app-layout={layout}
      data-selected={selected ? "true" : "false"}
      {...rootRestProps}
      {...props}
      onClick={handleCardClick}
    >
      <CardContent
        className={contentClassName}
        sx={toSxArray({
          gap: resolvedDensity === "compact" ? 1 : 1.2,
        })}
        {...contentRootRestProps}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Checkbox
            checked={selected}
            disabled={disabled}
            inputProps={{ "aria-label": selectionLabel }}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onToggleSelected?.(event.target.checked)}
            {...checkboxSlotProps}
          />
          <Stack sx={toSxArray({ minWidth: 0, flex: "1 1 auto" })}>
            {title ? <Typography fontWeight={700} {...titleSlotProps}>{title}</Typography> : null}
            {subtitle ? (
              <Typography variant="body2" color="text.secondary" {...subtitleSlotProps}>
                {subtitle}
              </Typography>
            ) : null}
            {meta ? (
              <Typography variant="caption" color="text.secondary" {...metaSlotProps}>
                {meta}
              </Typography>
            ) : null}
          </Stack>
        </Stack>
        {resolvedActions ? (
          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            sx={toSxArray({
              width: "100%",
              paddingTop: 1,
              borderTop: "1px solid var(--dash-border-soft, var(--mui-palette-divider))",
              "& .MuiButton-root": {
                flex: "1 1 auto",
              },
            })}
            {...actionsRestProps}
          >
            {resolvedActions}
          </Stack>
        ) : null}
      </CardContent>
    </Card>
  );
}
