import { styled } from "@/shared/ui/mui/styles";
import { useMemo } from "react";
import type { GridColDef } from "@/shared/ui/mui/x-data-grid";
import { formatDateTime } from "@/shared/utils/date";
import { AppButton, ActionBar, AppCard, InformativeMobileCard, ResponsiveTable, AppStack } from "@/shared/components";
import type { ReactElement } from "react";
import DeleteSweepRoundedIcon from "@/shared/ui/icons/DeleteSweepRounded";
import DoneAllRoundedIcon from "@/shared/ui/icons/DoneAllRounded";
import FilterAltRoundedIcon from "@/shared/ui/icons/FilterAltRounded";
import MarkEmailReadRoundedIcon from "@/shared/ui/icons/MarkEmailReadRounded";
import RefreshRoundedIcon from "@/shared/ui/icons/RefreshRounded";
import { Chip, Typography } from "@/shared/ui/mui";
import type { Identifier } from "@/types/global";
import type { NotificationModel } from "@/types/models";

type NotificationsListCardProps = {
  items: NotificationModel[];
  unreadCount: number;
  onlyUnread: boolean;
  loading: boolean;
  refreshing: boolean;
  error: string;
  onToggleOnlyUnread: () => void;
  onRefresh: () => void | Promise<void>;
  onMarkAllRead: () => void | Promise<void>;
  onClearRead: () => void;
  onMarkRead: (id: Identifier) => void | Promise<void>;
};

const NotificationMobileCard = styled(InformativeMobileCard, {
  shouldForwardProp: (prop) => prop !== "read",
})<{ read: number }>(({ read }) => ({
  borderColor: read ? "var(--mui-palette-divider)" : "var(--mui-palette-primary-main)",
  background: read
    ? "linear-gradient(160deg, var(--dash-solid-panel-bg-start), var(--dash-solid-panel-bg-end))"
    : "linear-gradient(160deg, color-mix(in srgb, var(--dash-selected-bg) 72%, var(--dash-solid-panel-bg-start)), var(--dash-solid-panel-bg-end))",
}));

const NotificationMarkReadAction = styled(AppButton)({
  justifyContent: "flex-start",
  paddingInline: 0,
  minHeight: 44,
});

export function NotificationsListCard({
  items,
  unreadCount,
  onlyUnread,
  loading,
  refreshing,
  error,
  onToggleOnlyUnread,
  onRefresh,
  onMarkAllRead,
  onClearRead,
  onMarkRead,
}: NotificationsListCardProps): ReactElement {
  const columns = useMemo<GridColDef<NotificationModel>[]>(
    () => [
      { field: "title", headerName: "Título", flex: 1.1, minWidth: 180 },
      { field: "message", headerName: "Mensagem", flex: 1.8, minWidth: 280 },
      {
        field: "category",
        headerName: "Categoria",
        flex: 0.7,
        minWidth: 120,
        renderCell: ({ row }) => row.category || "Geral",
      },
      {
        field: "createdAt",
        headerName: "Criada em",
        flex: 0.9,
        minWidth: 170,
        renderCell: ({ row }) => (row.createdAt ? formatDateTime(row.createdAt) : "-"),
      },
      {
        field: "read",
        headerName: "Status",
        flex: 0.7,
        minWidth: 120,
        renderCell: ({ row }) => (
          <Chip
            size="small"
            color={row.read ? "default" : "primary"}
            label={row.read ? "Lida" : "Não lida"}
          />
        ),
      },
      {
        field: "actions",
        headerName: "Ações",
        sortable: false,
        filterable: false,
        minWidth: 170,
        flex: 0.9,
        renderCell: ({ row }) =>
          row.read ? null : (
            <AppButton
              type="button"
              action="quiet"
              size="small"
              startIcon={<MarkEmailReadRoundedIcon />}
              onClick={() => onMarkRead(row.id)}
              disabled={refreshing}
            >
              Marcar lida
            </AppButton>
          ),
      },
    ],
    [onMarkRead, refreshing]
  );

  return (
    <AppCard
      className="dashboard-notifications-card"
      aria-busy={loading || refreshing ? "true" : "false"}
      title={
        <AppStack spacing={0.5}>
          <Typography variant="h5">Notificações</Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount === 1 ? "1 notificação não lida" : `${unreadCount} notificações não lidas`}
          </Typography>
        </AppStack>
      }
      actions={
        <ActionBar direction={{ xs: "column", md: "row" }}>
          <AppButton
            type="button"
            id="toggleUnreadOnly"
            action="quiet"
            startIcon={<FilterAltRoundedIcon />}
            onClick={onToggleOnlyUnread}
            aria-pressed={onlyUnread ? "true" : "false"}
          >
            {onlyUnread ? "Exibir todas" : "Somente não lidas"}
          </AppButton>

          <AppButton
            type="button"
            id="refreshNotifications"
            action="secondary"
            startIcon={<RefreshRoundedIcon />}
            onClick={onRefresh}
            disabled={refreshing}
          >
            Atualizar
          </AppButton>

          <AppButton
            type="button"
            id="markAllNotificationsRead"
            action="primary"
            startIcon={<DoneAllRoundedIcon />}
            onClick={onMarkAllRead}
            disabled={refreshing || unreadCount <= 0}
          >
            Marcar todas como lidas
          </AppButton>

          <AppButton
            type="button"
            id="clearReadNotifications"
            action="destructive"
            startIcon={<DeleteSweepRoundedIcon />}
            onClick={onClearRead}
            disabled={refreshing}
          >
            Limpar lidas
          </AppButton>
        </ActionBar>
      }
      error={error}
      layout="dashboard-panel"
    >
      <ResponsiveTable<NotificationModel>
        id="notificationList"
        rows={items}
        columns={columns}
        loading={loading}
        processing={refreshing}
        error={error}
        preferenceKey="notifications"
        loadingMessage="Carregando notificações..."
        selectionEnabled={false}
        emptyMessage="Nenhuma notificação encontrada para o filtro selecionado."
        renderMobileCard={({ row }) => (
          <NotificationMobileCard
            read={row.read ? 1 : 0}
            data-read={row.read ? "true" : "false"}
            title={row.title}
            subtitle={row.message}
            meta={row.createdAt ? formatDateTime(row.createdAt) : ""}
            actions={
              <AppStack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip size="small" label={row.category || "Geral"} />
                <Chip
                  size="small"
                  color={row.read ? "default" : "primary"}
                  label={row.read ? "Lida" : "Não lida"}
                />
                {!row.read ? (
                  <NotificationMarkReadAction
                    type="button"
                    action="quiet"
                    startIcon={<MarkEmailReadRoundedIcon />}
                    onClick={() => onMarkRead(row.id)}
                    disabled={refreshing}
                  >
                    Marcar como lida
                  </NotificationMarkReadAction>
                ) : null}
              </AppStack>
            }
          />
        )}
      />
    </AppCard>
  );
}

