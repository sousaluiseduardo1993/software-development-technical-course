import type { ReactElement, ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/shared/auth/AuthProvider";
import { AppThemeProvider } from "@/shared/theme/AppThemeProvider";
import { NotificationProvider } from "@/shared/notifications/NotificationProvider";
import { queryClient } from "@/services/queryClient";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps): ReactElement {
  return (
    <AppThemeProvider>
      <NotificationProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>{children}</AuthProvider>
        </QueryClientProvider>
      </NotificationProvider>
    </AppThemeProvider>
  );
}

