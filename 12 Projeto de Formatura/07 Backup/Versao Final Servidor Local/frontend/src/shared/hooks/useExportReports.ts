import { useQueryClient } from "@tanstack/react-query";
import { accountEndpoints } from "@/services/endpoints/dashboard/account";
import { queryKeys } from "@/services/api/queryKeys";

export function useExportReports() {
  const queryClient = useQueryClient();

  async function refreshNotifications() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  }

  async function exportCsv() {
    const result = await accountEndpoints.exportCsv();
    await refreshNotifications();
    return result;
  }

  async function exportPdf() {
    const result = await accountEndpoints.exportPdf();
    await refreshNotifications();
    return result;
  }

  return { exportCsv, exportPdf };
}


