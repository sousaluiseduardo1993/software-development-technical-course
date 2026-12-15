import { Suspense, lazy, useEffect, useMemo, useRef } from "react";
import { Typography } from "@/shared/ui/mui";
import { PlanBillingSection } from "@/features/account/components/sections/PlanBillingSection";
import { ProfileSection } from "@/features/account/components/sections/ProfileSection";
import {
  AppBox,
  AppCard,
  AppStack,
  ConfirmDialog,
  LoadingState,
  PageShell,
} from "@/shared/components";
import { CATEGORY_FIELDS, CHANNEL_FIELDS } from "@/features/account/types/account.constants";
import { useAccountPageController } from "@/features/account/hooks/useAccountPageController";

const ContactAccessSection = lazy(() =>
  import("@/features/account/components/sections/ContactAccessSection").then((module) => ({
    default: module.ContactAccessSection,
  }))
);
const SecuritySection = lazy(() =>
  import("@/features/account/components/sections/SecuritySection").then((module) => ({
    default: module.SecuritySection,
  }))
);
const SessionsSection = lazy(() =>
  import("@/features/account/components/sections/SessionsSection").then((module) => ({
    default: module.SessionsSection,
  }))
);
const NotificationPrefsSection = lazy(() =>
  import("@/features/account/components/sections/NotificationPrefsSection").then((module) => ({
    default: module.NotificationPrefsSection,
  }))
);
const PrivacyDataSection = lazy(() =>
  import("@/features/account/components/sections/PrivacyDataSection").then((module) => ({
    default: module.PrivacyDataSection,
  }))
);

export function AccountPage() {
  const {
    account,
    refreshing,
    error,
    sections,
    profile,
    passwordForm,
    prefs,
    pendingEmail,
    deletePwd,
    profileStatus,
    emailStatus,
    prefStatus,
    planStatus,
    actionState,
    confirmDialog,
    onProfileFieldChange,
    onProfilePhoneChange = (value: string) => onProfileFieldChange("phone", value),
    onPasswordFormChange,
    onToggleChannel,
    onToggleCategory,
    onFrequencyChange,
    onSaveProfile,
    onSendEmailChange,
    onStartPhoneChange,
    onChangePassword,
    onClearLoginHistory,
    onRefreshSessions,
    onCloseSession,
    onCloseAllSessions,
    onUpgradePlan,
    onCancelPlan,
    onClearInvoiceHistory,
    onDownloadInvoice,
    onSavePrefs,
    onExportCsv,
    onExportPdf,
    onDeleteAccount,
    onUpdatePayment,
    onRemovePayment,
    onConfirmDialogAction,
    onCloseConfirmDialog,
    setPendingEmail,
    setDeletePwd,
    notify,
  } = useAccountPageController();
  const lastErrorToastRef = useRef("");

  const handleUpdatePayment = useMemo(
    () =>
      onUpdatePayment ||
      (() => notify("Atualização de cartão depende do backend de cobrança.", "info")),
    [notify, onUpdatePayment]
  );
  const handleRemovePayment = useMemo(
    () => onRemovePayment || (() => notify("Método de pagamento removido localmente.", "info")),
    [notify, onRemovePayment]
  );

  const busyState = useMemo(
    () => ({
      profile: refreshing || actionState.profile,
      email: refreshing || actionState.email,
      phone: refreshing || actionState.phone,
      password: refreshing || actionState.password,
      clearLoginHistory: refreshing || actionState.clearLoginHistory,
      sessions: refreshing || actionState.sessions,
      closeAllSessions: refreshing || actionState.closeAllSessions,
      preferences: refreshing || actionState.preferences,
      upgradePlan: refreshing || actionState.upgradePlan,
      cancelPlan: refreshing || actionState.cancelPlan,
      clearInvoiceHistory: refreshing || actionState.clearInvoiceHistory,
      exportCsv: refreshing || actionState.exportCsv,
      exportPdf: refreshing || actionState.exportPdf,
      deleteAccount: refreshing || actionState.deleteAccount,
    }),
    [actionState, refreshing]
  );
  const useSoftAccountConfirmOverlay =
    confirmDialog.payload === "clearLoginHistory" ||
    confirmDialog.payload === "clearInvoiceHistory" ||
    confirmDialog.payload === "closeAllSessions" ||
    confirmDialog.payload === "cancelPlan";

  useEffect(() => {
    const nextError = String(error || "").trim();
    if (!nextError) {
      lastErrorToastRef.current = "";
      return;
    }
    if (lastErrorToastRef.current === nextError) return;
    lastErrorToastRef.current = nextError;
    notify(nextError, "error");
  }, [error, notify]);

  const sectionFallback = useMemo(
    () => <LoadingState label="Carregando seção..." variant="skeleton" surface="card" density="compact" />,
    []
  );

  return (
    <PageShell id="view-account" ariaLabel="Conta" layout="dashboard-account" data-title="Conta">

      <AppBox className="dashboard-account-layout">
        <AppCard
          className="dashboard-account-main-card"
          layout="dashboard-panel"
          aria-busy={refreshing ? "true" : "false"}
          contentClassName="dashboard-card-content dashboard-account-main-card-content"
          title={
            <AppStack spacing={0.4}>
              <Typography variant="overline" color="text.secondary" className="dashboard-overline">
                Conta
              </Typography>
              <Typography variant="h5">Configurações da conta</Typography>
            </AppStack>
          }
          subtitle="Gerencie seus dados pessoais, segurança, notificações, cobrança e privacidade em um fluxo único."
        >
          <AppBox className="dashboard-account-main-grid">
            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <form id="profileForm" className="dashboard-account-form" onSubmit={onSaveProfile}>
                <ProfileSection
                  section={sections[0]}
                  profile={profile}
                  profileStatus={profileStatus}
                  saving={busyState.profile}
                  onProfileChange={onProfileFieldChange}
                />
              </form>
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <Suspense fallback={sectionFallback}>
                <ContactAccessSection
                  section={sections[1]}
                  profile={profile}
                  pendingEmail={pendingEmail}
                  emailStatus={emailStatus}
                  busyEmail={busyState.email}
                  busyPhone={busyState.phone}
                  onPendingEmailChange={setPendingEmail}
                  onProfilePhoneChange={onProfilePhoneChange}
                  onSendEmailChange={onSendEmailChange}
                  onStartPhoneChange={onStartPhoneChange}
                />
              </Suspense>
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <Suspense fallback={sectionFallback}>
                <SecuritySection
                  section={sections[2]}
                  account={account}
                  passwordForm={passwordForm}
                  changingPassword={busyState.password}
                  clearingLoginHistory={busyState.clearLoginHistory}
                  onPasswordFormChange={onPasswordFormChange}
                  onChangePassword={onChangePassword}
                  onClearLoginHistory={onClearLoginHistory}
                />
              </Suspense>
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <Suspense fallback={sectionFallback}>
                <SessionsSection
                  section={sections[3]}
                  sessions={account?.security?.sessions}
                  refreshingSessions={busyState.sessions}
                  closingAllSessions={busyState.closeAllSessions}
                  closingSessionId={actionState.closeSessionId}
                  onCloseSession={onCloseSession}
                  onRefreshSessions={onRefreshSessions}
                  onCloseAllSessions={onCloseAllSessions}
                />
              </Suspense>
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <Suspense fallback={sectionFallback}>
                <NotificationPrefsSection
                  section={sections[4]}
                  channelFields={CHANNEL_FIELDS}
                  categoryFields={CATEGORY_FIELDS}
                  prefs={prefs}
                  prefStatus={prefStatus}
                  savingPrefs={busyState.preferences}
                  onToggleChannel={onToggleChannel}
                  onToggleCategory={onToggleCategory}
                  onFrequencyChange={onFrequencyChange}
                  onSavePrefs={onSavePrefs}
                />
              </Suspense>
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <PlanBillingSection
                section={sections[5]}
                account={account}
                planStatus={planStatus}
                upgradingPlan={busyState.upgradePlan}
                cancellingPlan={busyState.cancelPlan}
                clearingInvoiceHistory={busyState.clearInvoiceHistory}
                downloadingInvoiceId={actionState.invoiceDownloadId}
                onUpgradePlan={onUpgradePlan}
                onCancelPlan={onCancelPlan}
                onClearInvoiceHistory={onClearInvoiceHistory}
                onDownloadInvoice={onDownloadInvoice}
                onUpdatePayment={handleUpdatePayment}
                onRemovePayment={handleRemovePayment}
              />
            </AppBox>

            <AppBox className="dashboard-account-block dashboard-account-block--panel">
              <Suspense fallback={sectionFallback}>
                <PrivacyDataSection
                  section={sections[6]}
                  deletePwd={deletePwd}
                  exportingCsv={busyState.exportCsv}
                  exportingPdf={busyState.exportPdf}
                  deletingAccount={busyState.deleteAccount}
                  onDeletePwdChange={setDeletePwd}
                  onExportCsv={onExportCsv}
                  onExportPdf={onExportPdf}
                  onDeleteAccount={onDeleteAccount}
                />
              </Suspense>
            </AppBox>
          </AppBox>
        </AppCard>
      </AppBox>

      <ConfirmDialog
        overlayVariant={useSoftAccountConfirmOverlay ? "soft" : "none"}
        closeOnOverlayClick={useSoftAccountConfirmOverlay}
        open={confirmDialog.open}
        onClose={onCloseConfirmDialog}
        onConfirm={onConfirmDialogAction}
        title={confirmDialog.title || "Confirmação"}
        description={confirmDialog.description || ""}
        confirmText={confirmDialog.confirmText || "Confirmar"}
        confirmColor="error"
        busy={refreshing || confirmDialog.busy}
      />
    </PageShell>
  );
}

