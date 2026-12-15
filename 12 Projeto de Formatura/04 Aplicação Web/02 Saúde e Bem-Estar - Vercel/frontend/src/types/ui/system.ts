import type { CSSProperties } from "react";
import type { SxProps, Theme } from "@/shared/ui/mui/styles";

export type UiSlotVisualProps = {
  sx?: SxProps<Theme>;
  className?: string;
  style?: CSSProperties;
  classes?: {
    root?: string;
    content?: string;
    title?: string;
    subtitle?: string;
    actions?: string;
    checkbox?: string;
    toolbar?: string;
    meta?: string;
    label?: string;
    clearButton?: string;
    spinner?: string;
    skeleton?: string;
    errorAlert?: string;
  };
};

export type GridPreferencesModel = {
  density: "compact" | "standard" | "comfortable";
  paginationModel: {
    page: number;
    pageSize: number;
  };
  columnVisibilityModel: {
    id?: boolean;
    title?: boolean;
    message?: boolean;
    category?: boolean;
    createdAt?: boolean;
    read?: boolean;
    actions?: boolean;
    date?: boolean;
    amount?: boolean;
    status?: boolean;
    email?: boolean;
    role?: boolean;
    accountStatus?: boolean;
    planStatus?: boolean;
    created?: boolean;
  };
};
