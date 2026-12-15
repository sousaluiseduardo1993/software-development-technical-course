import type { ReactElement } from "react";
import { Chip, Grid, Typography } from "@/shared/ui/mui";
import { ActionBar, AppAlert, AppButton, AppCard, AppStack, ErrorState, LoadingState } from "@/shared/components";
import { formatCurrency, formatDateTime } from "@/features/admin/utils/adminFormatters";
import type { AdminSummaryModel } from "@/types/models";

type SummaryCard = { label: string; value: string | number };

type AdminOverviewTabProps = {
  summaryCards: SummaryCard[];
  summary: AdminSummaryModel | null;
  onQuickAction: (action: string) => void;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
};

export function AdminOverviewTab({
  summaryCards,
  summary,
  onQuickAction,
  loading,
  error,
  onRetry,
}: AdminOverviewTabProps): ReactElement {
  if (loading && !summary) return <LoadingState label="Carregando painel operacional..." surface="card" />;
  if (error && !summary) return <ErrorState title="Falha ao carregar o resumo" description={error} action={<AppButton action="quiet" onClick={onRetry}>Tentar novamente</AppButton>} />;

  return (
    <AppStack spacing={2}>
      <ActionBar layout="inline">
        <AppButton action="primary" onClick={() => onQuickAction("refresh")}>Atualizar dados</AppButton>
        <AppButton action="secondary" onClick={() => onQuickAction("blocked")}>Ver bloqueados</AppButton>
        <AppButton action="secondary" onClick={() => onQuickAction("deleted")}>Ver soft delete</AppButton>
        <AppButton action="secondary" disabled={!summary?.pendingInvoices.length} onClick={() => onQuickAction("pending")}>Ver faturas pendentes</AppButton>
        <AppButton action="secondary" onClick={() => onQuickAction("audit")}>Auditoria recente</AppButton>
        <AppButton action="secondary" onClick={() => onQuickAction("maintenance")}>Ir para manutenção</AppButton>
        <AppButton action="quiet" onClick={() => onQuickAction("clear")}>Limpar filtros globais</AppButton>
      </ActionBar>

      <Grid container spacing={2}>
        {summaryCards.map((card) => (
          <Grid key={card.label} size={{ xs: 12, sm: 6, lg: 3 }}>
            <AppCard className="dashboard-admin-kpi-card" title={<Typography variant="caption" color="text.secondary">{card.label}</Typography>} layout="dashboard-kpi" contentClassName="dashboard-card-content dashboard-card-content--compact">
              <Typography variant="h4" fontWeight={800}>{card.value}</Typography>
            </AppCard>
          </Grid>
        ))}
      </Grid>

      {summary?.alerts.length ? (
        <AppStack spacing={1}>
          {summary.alerts.map((alert) => (
            <AppAlert key={alert.type} severity={alert.severity}>{alert.title}: {alert.message} ({alert.total})</AppAlert>
          ))}
        </AppStack>
      ) : <AppAlert severity="success">Nenhum alerta administrativo prioritário.</AppAlert>}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 4 }}>
          <AppCard title="Distribuição de planos" layout="dashboard-panel">
            <AppStack direction="row" spacing={1} flexWrap="wrap">
              {(summary?.planDistribution || []).map((item) => <Chip key={item.level} label={`${item.level}: ${item.total}`} />)}
            </AppStack>
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <AppCard title="Usuários com muitas sessões" layout="dashboard-panel">
            <AppStack spacing={1}>
              {(summary?.usersWithManySessions || []).map((item) => <Typography key={String(item.id)} variant="body2">{item.name || item.email}: {item.activeSessions} sessões</Typography>)}
              {!summary?.usersWithManySessions.length ? <Typography color="text.secondary">Nenhum caso.</Typography> : null}
            </AppStack>
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <AppCard title="Purges próximos" layout="dashboard-panel">
            <AppStack spacing={1}>
              {(summary?.softDeletedNearPurge || []).map((item) => <Typography key={String(item.id)} variant="body2">{item.name || item.email}: {formatDateTime(item.purgeAt)}</Typography>)}
              {!summary?.softDeletedNearPurge.length ? <Typography color="text.secondary">Nenhum purge nos próximos 7 dias.</Typography> : null}
            </AppStack>
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <AppCard title="Faturas pendentes" layout="dashboard-panel">
            <AppStack spacing={1}>
              {(summary?.pendingInvoices || []).map((item) => <Typography key={String(item.id)} variant="body2">#{item.id} · {item.name || item.email} · {formatCurrency(item.amountCents, item.currency)}</Typography>)}
              {!summary?.pendingInvoices.length ? <Typography color="text.secondary">Nenhuma fatura pendente.</Typography> : null}
            </AppStack>
          </AppCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 6 }}>
          <AppCard title="Eventos administrativos recentes" layout="dashboard-panel">
            <AppStack spacing={1}>
              {(summary?.recentAudit || []).map((item) => <Typography key={String(item.id)} variant="body2">{formatDateTime(item.createdAt)} · {item.action} · {item.targetEmail || "sem alvo"}</Typography>)}
              {!summary?.recentAudit.length ? <Typography color="text.secondary">Sem eventos recentes.</Typography> : null}
            </AppStack>
          </AppCard>
        </Grid>
      </Grid>
    </AppStack>
  );
}
