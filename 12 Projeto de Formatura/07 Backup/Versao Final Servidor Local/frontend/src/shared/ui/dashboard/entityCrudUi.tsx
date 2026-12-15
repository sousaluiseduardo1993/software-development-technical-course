import type { JSX } from "react";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import { ActionBar, ActionButton } from "@/shared/ui/system";
import { toDate } from "@/shared/utils/date";
import type { Identifier } from "@/types/global";

type DateTimeLike = {
  dateTime?: string;
  date?: string;
  time?: string;
};

type CrudRow = {
  id: Identifier;
};

type MobileCrudAction = {
  key: string;
  label: string;
  action: "quiet" | "destructive";
  icon: JSX.Element;
  onClick: () => void;
  disabled: boolean;
};

type DefaultMobileActionsParams<TRow extends CrudRow> = {
  row: TRow;
  refreshing: boolean;
  onOpenEdit: (row: TRow) => void;
  onDeleteSingle: (row: TRow) => void;
};

export function compareDateDesc<TItem extends DateTimeLike>(a: TItem, b: TItem): number {
  const dateA = toDate(a.dateTime)?.getTime() || 0;
  const dateB = toDate(b.dateTime)?.getTime() || 0;
  return dateB - dateA;
}

export function toDateTimeValue<TItem extends DateTimeLike>(item: TItem): number {
  const raw = `${item.date || ""} ${item.time || ""}`.trim();
  const date = toDate(raw);
  if (date) return date.getTime();
  return toDate(item.date)?.getTime() || 0;
}

export function createDefaultMobileActions<TRow extends CrudRow>({
  row,
  refreshing,
  onOpenEdit,
  onDeleteSingle,
}: DefaultMobileActionsParams<TRow>): MobileCrudAction[] {
  return [
    {
      key: `${row.id}_edit`,
      label: "Editar",
      action: "quiet",
      icon: <EditRoundedIcon />,
      onClick: () => onOpenEdit(row),
      disabled: refreshing,
    },
    {
      key: `${row.id}_delete`,
      label: "Excluir",
      icon: <DeleteOutlineRoundedIcon />,
      action: "destructive",
      onClick: () => onDeleteSingle(row),
      disabled: refreshing,
    },
  ];
}

export function renderActionsCell<TRow extends CrudRow>(
  row: TRow,
  onOpenEdit: (row: TRow) => void,
  onDeleteSingle: (row: TRow) => void,
  refreshing: boolean
): JSX.Element {
  return (
    <ActionBar direction="row" spacing={1} density="compact">
      <ActionButton
        type="button"
        action="quiet"
        size="small"
        startIcon={<EditRoundedIcon />}
        onClick={() => onOpenEdit(row)}
        disabled={refreshing}
      >
        Editar
      </ActionButton>
      <ActionButton
        type="button"
        action="destructive"
        size="small"
        startIcon={<DeleteOutlineRoundedIcon />}
        onClick={() => onDeleteSingle(row)}
        disabled={refreshing}
      >
        Excluir
      </ActionButton>
    </ActionBar>
  );
}
