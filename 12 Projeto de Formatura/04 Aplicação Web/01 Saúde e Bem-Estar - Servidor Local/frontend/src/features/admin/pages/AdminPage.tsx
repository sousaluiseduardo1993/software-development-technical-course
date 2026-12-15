import {
  AppButton,
  ActionBar,
  LoadingState,
  PageShell,
  SectionHeader,
  AppAlert,
} from "@/shared/components";
import type { ReactElement, SyntheticEvent } from "react";
import { lazy, Suspense, useCallback, useMemo } from "react";
import { Tab, Tabs, useMediaQuery, useTheme } from "@/shared/ui/mui";
import { getAppTokens } from "@/theme/runtime";
import { useAdminPageController } from "@/features/admin/hooks/useAdminPageController";

type AdminPageController = ReturnType<typeof useAdminPageController>;

type AdminTabKey = "overview" | "users" | "security" | "billing" | "audit" | "maintenance";

const AdminAuditTab = lazy(() =>
  import("@/features/admin/components/AdminAuditTab").then((module) => ({
    default: module.AdminAuditTab,
  }))
);
const AdminBillingTab = lazy(() =>
  import("@/features/admin/components/AdminBillingTab").then((module) => ({
    default: module.AdminBillingTab,
  }))
);
const AdminOverviewTab = lazy(() =>
  import("@/features/admin/components/AdminOverviewTab").then((module) => ({
    default: module.AdminOverviewTab,
  }))
);
const AdminSecurityTab = lazy(() =>
  import("@/features/admin/components/AdminSecurityTab").then((module) => ({
    default: module.AdminSecurityTab,
  }))
);
const AdminUsersTab = lazy(() =>
  import("@/features/admin/components/AdminUsersTab").then((module) => ({
    default: module.AdminUsersTab,
  }))
);
const AdminMaintenanceTab = lazy(() =>
  import("@/features/admin/components/AdminMaintenanceTab").then((module) => ({
    default: module.AdminMaintenanceTab,
  }))
);
const AdminStepUpDialog = lazy(() =>
  import("@/features/admin/components/AdminStepUpDialog").then((module) => ({
    default: module.AdminStepUpDialog,
  }))
);
const AdminDeleteDialog = lazy(() =>
  import("@/features/admin/components/AdminDeleteDialog").then((module) => ({
    default: module.AdminDeleteDialog,
  }))
);

function renderTabContent(
  controller: AdminPageController,
  admin: AdminPageController["admin"]
): ReactElement {
  const currentUserId = controller.user?.id;

  if (controller.tab === "overview") {
    return (
      <AdminOverviewTab
        summaryCards={controller.summaryCards}
        summary={admin.summary ?? null}
        onQuickAction={controller.onQuickAction}
        loading={admin.states?.summary?.loading ?? admin.loading}
        error={admin.states?.summary?.error ?? admin.error}
        onRetry={admin.reloadSummary ?? admin.reload}
      />
    );
  }

  if (controller.tab === "users") {
    return (
      <AdminUsersTab
        {...controller}
        {...admin}
        {...(currentUserId != null ? { currentUserId } : {})}
      />
    );
  }

  if (controller.tab === "security") {
    return (
      <AdminSecurityTab
        {...controller}
        {...admin}
      />
    );
  }

  if (controller.tab === "billing") {
    return (
      <AdminBillingTab
        {...controller}
        {...admin}
      />
    );
  }

  if (controller.tab === "maintenance") {
    return <AdminMaintenanceTab {...controller} {...admin} />;
  }

  return (
    <AdminAuditTab
      {...controller}
      {...admin}
    />
  );
}

export function AdminPage(): ReactElement {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const isMobileTabs = useMediaQuery(
    theme.breakpoints.down(tokens.responsive.breakpoints.tablet || "sm")
  );
  const controller = useAdminPageController();
  const { admin } = controller;
  const handleTabChange = useCallback(
    (_event: SyntheticEvent, value: AdminTabKey) => controller.setTab(value),
    [controller]
  );
  const handleOpenStepUp = useCallback(() => {
    controller.setStepUpDialogOpen(true);
  }, [controller]);
  const currentTabContent = useMemo(() => renderTabContent(controller, admin), [admin, controller]);

  return (
    <PageShell id="view-admin" ariaLabel="Admin" layout="dashboard-page" className="dashboard-view-admin">
      <SectionHeader
        title="Painel administrativo"
        subtitle="Gerencie usuários, segurança, financeiro e auditoria em um único ambiente."
        layout="dashboard-page"
      />

      <ActionBar
        className="dashboard-admin-command-bar"
        direction={{ xs: "column", md: "row" }}
        spacing={1}
        layout="inline"
      >
        <AppAlert
          severity={admin.stepUp.active ? "success" : "warning"}
          className="dashboard-admin-stepup-alert"
        >
          {admin.stepUp.active
            ? `Step-up ativo até ${controller.stepUpExpiresLabel || "fim da janela"}.`
            : "Step-up inativo: confirme senha para ações críticas."}
        </AppAlert>
        <AppButton
          action="primary"
          onClick={handleOpenStepUp}
          disabled={admin.refreshing}
        >
          Confirmar senha admin
        </AppButton>
        <AppButton
          action="quiet"
          onClick={admin.clearStepUp}
          disabled={!admin.stepUp.active || admin.refreshing}
        >
          Limpar step-up
        </AppButton>
        <AppButton action="quiet" onClick={admin.reload} disabled={admin.refreshing}>
          Atualizar dados
        </AppButton>
      </ActionBar>

      <Tabs
        className="dashboard-admin-tabs"
        data-app-tabs="section"
        value={controller.tab}
        onChange={handleTabChange}
        variant={isMobileTabs ? "scrollable" : "standard"}
        scrollButtons="auto"
        aria-label="Navegação das seções administrativas"
      >
        <Tab label={isMobileTabs ? "Geral" : "Visão Geral"} value="overview" />
        <Tab label="Usuários" value="users" />
        <Tab label="Segurança" value="security" />
        <Tab label="Financeiro" value="billing" />
        <Tab label="Auditoria" value="audit" />
        <Tab label="Manutenção" value="maintenance" />
      </Tabs>

      <Suspense
        fallback={
          <LoadingState label="Carregando seção administrativa..." variant="skeleton" surface="card" />
        }
      >
        {currentTabContent}
      </Suspense>

      {controller.stepUpDialogOpen ? (
        <Suspense
          fallback={
            <LoadingState label="Carregando formulário..." variant="skeleton" surface="inline" />
          }
        >
          <AdminStepUpDialog
            open={controller.stepUpDialogOpen}
            onClose={controller.onCloseStepUpDialog}
            onConfirm={controller.onStepUpConfirm}
            refreshing={admin.refreshing}
            password={controller.stepUpPassword}
            onPasswordChange={controller.setStepUpPassword}
          />
        </Suspense>
      ) : null}

      {controller.deleteDialogOpen ? (
        <Suspense
          fallback={
            <LoadingState label="Carregando formulário..." variant="skeleton" surface="inline" />
          }
        >
          <AdminDeleteDialog
            open={controller.deleteDialogOpen}
            onClose={controller.onCloseDeleteDialog}
            onConfirm={controller.onDeleteConfirm}
            refreshing={admin.refreshing}
            deletePhrase={controller.deletePhrase}
            deleteEmailConfirm={controller.deleteEmailConfirm}
            deleteReason={controller.deleteReason}
            selectedEmail={controller.selectedEmail}
            onDeletePhraseChange={controller.setDeletePhrase}
            onDeleteEmailConfirmChange={controller.setDeleteEmailConfirm}
            onDeleteReasonChange={controller.setDeleteReason}
          />
        </Suspense>
      ) : null}
    </PageShell>
  );
}

