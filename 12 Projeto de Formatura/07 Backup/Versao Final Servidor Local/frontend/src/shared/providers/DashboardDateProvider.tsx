import type { ReactElement, ReactNode } from "react";
import { AdapterDayjs } from "@/shared/ui/mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@/shared/ui/mui/x-date-pickers/LocalizationProvider";
import { ptBR as datePickersPtBR } from "@/shared/ui/mui/x-date-pickers/locales";
import "dayjs/locale/pt-br";

type DashboardDateProviderProps = {
  children: ReactNode;
};

type PickersLocaleText = NonNullable<
  React.ComponentProps<typeof LocalizationProvider>["localeText"]
>;

const RAW_PICKERS_LOCALE_TEXT =
  datePickersPtBR.components.MuiLocalizationProvider.defaultProps.localeText;

const PICKERS_LOCALE_TEXT: PickersLocaleText = Object.fromEntries(
  Object.entries(RAW_PICKERS_LOCALE_TEXT).filter(([, value]) => value !== undefined)
) as PickersLocaleText;

export function DashboardDateProvider({ children }: DashboardDateProviderProps): ReactElement {
  return (
    <LocalizationProvider
      dateAdapter={AdapterDayjs}
      adapterLocale="pt-br"
      localeText={PICKERS_LOCALE_TEXT}
    >
      {children}
    </LocalizationProvider>
  );
}

