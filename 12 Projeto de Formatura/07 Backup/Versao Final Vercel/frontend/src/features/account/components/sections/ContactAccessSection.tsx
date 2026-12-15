import { memo, type ChangeEvent, type ReactElement } from "react";
import { Grid, Typography } from "@/shared/ui/mui";
import { AppStack, AppInput, ActionBar, AppButton, SettingsSectionCard } from "@/shared/components";
import type { ContactAccessSectionProps } from "@/features/account/types/accountPage.types";

function ContactAccessSectionComponent({
  section,
  profile,
  pendingEmail,
  emailStatus,
  busyEmail,
  busyPhone,
  onPendingEmailChange,
  onProfilePhoneChange,
  onSendEmailChange,
  onStartPhoneChange,
}: ContactAccessSectionProps): ReactElement {
  const emailStatusId = emailStatus ? "emailStatus" : undefined;

  const handlePendingEmailChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onPendingEmailChange(event.target.value);
  };

  const handleProfilePhoneChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onProfilePhoneChange(event.target.value);
  };

  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--profile"
      subtitle="Controle canais de acesso e mantenha seus dados de recuperação em dia."
    >
      <AppStack spacing={1.25}>
        <AppInput
          id="profileEmail"
          label="E-mail atual"
          type="email"
          autoComplete="email"
          value={profile.email}
          slotProps={{ input: { readOnly: true } }}
        />

        <ActionBar
          component="form"
          className="dashboard-account-inline-action"
          direction={{ xs: "column", md: "row" }}
          spacing={1}
          onSubmit={onSendEmailChange}
          layout="inline"
        >
          <AppInput
            id="profileEmailPending"
            label="Novo e-mail"
            type="email"
            autoComplete="email"
            value={pendingEmail}
            aria-describedby={emailStatusId}
            onChange={handlePendingEmailChange}
          />
          <AppButton id="startEmailChange" action="secondary" type="submit" disabled={busyEmail}>
            Solicitar troca
          </AppButton>
        </ActionBar>

        {emailStatus ? (
          <Typography id="emailStatus" role="status" aria-live="polite" color="success.main">
            {emailStatus}
          </Typography>
        ) : null}

        <ActionBar
          component="form"
          className="dashboard-account-inline-action"
          direction={{ xs: "column", md: "row" }}
          spacing={1}
          onSubmit={onStartPhoneChange}
          layout="inline"
        >
          <AppInput
            id="profilePhone"
            label="Telefone"
            type="tel"
            autoComplete="tel"
            value={profile.phone}
            onChange={handleProfilePhoneChange}
          />
          <AppButton id="startPhoneChange" action="secondary" type="submit" disabled={busyPhone}>
            Atualizar telefone
          </AppButton>
        </ActionBar>
      </AppStack>

      <Grid container spacing={1}>
        <Grid size={12}>
          <Typography variant="caption" color="text.secondary" className="dashboard-inline-meta">
            Dica: manter e-mail e telefone atualizados facilita a recuperação e as confirmações de segurança.
          </Typography>
        </Grid>
      </Grid>
    </SettingsSectionCard>
  );
}

export const ContactAccessSection = memo(ContactAccessSectionComponent);
ContactAccessSection.displayName = "ContactAccessSection";
