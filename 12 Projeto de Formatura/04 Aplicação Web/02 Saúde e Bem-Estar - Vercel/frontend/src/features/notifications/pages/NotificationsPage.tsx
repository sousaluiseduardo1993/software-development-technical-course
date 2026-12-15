import { useMemo } from "react";
import { NotificationsListCard } from "@/features/notifications/components/NotificationsListCard";
import { ActivityTimelineCard } from "@/shared/ui/dashboard/ActivityTimelineCard";
import { ConfirmDialog, PageShell } from "@/shared/components";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { useAsyncActionController } from "@/shared/hooks/useAsyncActionController";
import { useConfirmableAction } from "@/shared/hooks/useConfirmableAction";
import { formatDateTime } from "@/shared/utils/date";
import { useNotificationsCenter } from "@/features/notifications/hooks/useNotificationsCenter";
import type { Identifier } from "@/types/global";

type TimelineKind = "meal" | "workout" | "agenda";

function mapCategoryToKind(category: string): TimelineKind {
  const value = String(category || "").toLowerCase();
  if (value.includes("treino")) return "workout";
  if (value.includes("refeicao")) return "meal";
  return "agenda";
}

export function NotificationsPage() {
  const {
    items,
    unreadCount,
    onlyUnread,
    setOnlyUnread,
    loading,
    refreshing,
    error,
    load,
    markAsRead,
    markAllRead,
    clearRead,
  } = useNotificationsCenter();
  const { notify } = useNotify();
  const asyncAction = useAsyncActionController({ notify });
  const clearReadConfirm = useConfirmableAction({
    title: "Limpar notificações lidas",
    confirmText: "Limpar",
  });

  const timelineItems = useMemo(
    () =>
      (items || []).slice(0, 6).map((item) => ({
        id: `notif_${item.id}`,
        title: item.title || DASHBOARD_COPY.notifications.pageLabel,
        subtitle: formatDateTime(item.createdAt) || item.message || DASHBOARD_COPY.common.noDetails,
        kind: mapCategoryToKind(item.category),
      })),
    [items]
  );
  const readCount = useMemo(() => (items || []).filter((item) => Boolean(item?.read)).length, [items]);

  async function onRefresh() {
    await asyncAction.run(() => load(), {
      successMessage: "Notificações atualizadas.",
      silentErrorToast: true,
    });
  }

  async function onMarkAllRead() {
    await asyncAction.run(() => markAllRead(), {
      successMessage: "Todas as notificações foram marcadas como lidas.",
      silentErrorToast: true,
    });
  }

  function onClearRead() {
    if (!readCount) {
      notify("Não há notificações lidas para limpar.", "info");
      return;
    }

    clearReadConfirm.requestConfirm({
      title: "Limpar notificações lidas",
      description: `Deseja remover ${readCount} ${readCount === 1 ? "notificação lida" : "notificações lidas"}?`,
      confirmText: "Limpar",
    });
  }

  async function onConfirmClearRead() {
    await clearReadConfirm.confirm(async () => {
      const result = await asyncAction.run(() => clearRead(), {
        successMessage: "Notificações lidas removidas.",
        silentErrorToast: true,
      });
      if (!result.ok) {
        throw new Error(result.error || "Falha ao limpar notificações lidas.");
      }
      return result;
    });
  }

  async function onMarkRead(id: Identifier) {
    await asyncAction.run(() => markAsRead(id), {
      successMessage: "Notificação marcada como lida.",
      silentErrorToast: true,
    });
  }

  return (
    <PageShell
      id="view-notifications"
      ariaLabel={DASHBOARD_COPY.notifications.pageLabel}
      layout="dashboard-page"
    >
      <NotificationsListCard
        items={items}
        unreadCount={unreadCount}
        onlyUnread={onlyUnread}
        loading={loading}
        refreshing={refreshing}
        error={error}
        onToggleOnlyUnread={() => setOnlyUnread((current) => !current)}
        onRefresh={onRefresh}
        onMarkAllRead={onMarkAllRead}
        onClearRead={onClearRead}
        onMarkRead={onMarkRead}
      />

      <ActivityTimelineCard
        title={DASHBOARD_COPY.notifications.timelineTitle}
        items={timelineItems}
        emptyText={DASHBOARD_COPY.notifications.timelineEmpty}
      />

      <ConfirmDialog
        overlayVariant="soft"
        closeOnOverlayClick
        open={clearReadConfirm.dialog.open}
        onClose={clearReadConfirm.cancel}
        onConfirm={onConfirmClearRead}
        title={clearReadConfirm.dialog.title}
        description={clearReadConfirm.dialog.description}
        confirmText={clearReadConfirm.dialog.confirmText}
        busy={refreshing || clearReadConfirm.busy}
        disableConfirm={!readCount}
      />
    </PageShell>
  );
}
