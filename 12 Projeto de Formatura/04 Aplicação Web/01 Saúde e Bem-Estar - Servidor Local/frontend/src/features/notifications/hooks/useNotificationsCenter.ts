import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  notificationsApi,
  normalizeNotifications,
} from "@/features/notifications/services/notificationsApi";
import { queryKeys } from "@/services/api/queryKeys";
import type { Identifier } from "@/types/global";

type NotificationsSummaryPayload = Awaited<ReturnType<typeof notificationsApi.getSummary>>;

function toUnreadCount(summary: NotificationsSummaryPayload | null | undefined, fallback = 0): number {
  const value = Number(summary?.nao_lidas ?? summary?.unreadCount ?? summary?.unread ?? fallback);
  if (!Number.isFinite(value) || value < 0) return fallback;
  return Math.floor(value);
}

function toErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

const NOTIFICATIONS_POLLING_INTERVAL_MS = 60_000;

export function useNotificationsCenter() {
  const queryClient = useQueryClient();
  const [actionError, setActionError] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const query = useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => notificationsApi.list({ status: "all" }),
    refetchInterval: NOTIFICATIONS_POLLING_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
  });

  const summaryQuery = useQuery({
    queryKey: queryKeys.notificationsSummary,
    queryFn: () => notificationsApi.getSummary({ status: "all" }),
    refetchInterval: NOTIFICATIONS_POLLING_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
  });

  const invalidateNotifications = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsSummary }),
    ]);
  };

  const markAsReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: invalidateNotifications,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao marcar notificação como lida.")),
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: invalidateNotifications,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao marcar todas as notificações como lidas.")),
  });

  const clearReadMutation = useMutation({
    mutationFn: notificationsApi.clearRead,
    onSuccess: invalidateNotifications,
    onError: (error: unknown) =>
      setActionError(toErrorMessage(error, "Falha ao limpar notificações lidas.")),
  });

  async function markAsRead(id: Identifier) {
    setActionError("");
    return markAsReadMutation.mutateAsync(id);
  }

  async function markAllRead() {
    setActionError("");
    return markAllReadMutation.mutateAsync();
  }

  async function clearRead() {
    setActionError("");
    return clearReadMutation.mutateAsync();
  }

  async function load() {
    const [listResult, summaryResult] = await Promise.all([query.refetch(), summaryQuery.refetch()]);
    return {
      list: listResult.data,
      summary: summaryResult.data,
    };
  }

  const normalizedItems = useMemo(
    () => normalizeNotifications(query.data || []),
    [query.data]
  );
  const unreadCountFallback = normalizedItems.filter((item) => !item.read).length;
  const unreadCount = toUnreadCount(summaryQuery.data, unreadCountFallback);
  const items = onlyUnread ? normalizedItems.filter((item) => !item.read) : normalizedItems;

  return {
    items,
    unreadCount,
    onlyUnread,
    setOnlyUnread,
    loading: query.isLoading || summaryQuery.isLoading,
    refreshing:
      markAsReadMutation.isPending || markAllReadMutation.isPending || clearReadMutation.isPending,
    error: actionError || query.error?.message || summaryQuery.error?.message || "",
    load,
    loadSummary: () => summaryQuery.refetch(),
    markAsRead,
    markAllRead,
    clearRead,
  };
}
