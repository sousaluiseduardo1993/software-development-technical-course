import type { AppThemeTokens } from "@/types/global/theme";

declare module "@mui/material/styles" {
  interface Theme {
    appTokens: AppThemeTokens;
  }

  interface ThemeOptions {
    appTokens?: AppThemeTokens;
  }
}

declare module "@mui/material/Paper" {
  interface PaperPropsVariantOverrides {
    dashboardPanel: true;
    dashboardKpi: true;
    dashboardCompact: true;
  }
}
