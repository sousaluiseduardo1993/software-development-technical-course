import { ActionBar, AppButton, SettingsSectionCard, AppInput } from "@/shared/components";
import type { ChangeEvent, ReactElement } from "react";
import { Grid, MenuItem, Typography } from "@/shared/ui/mui";
import type { ProfileSectionProps } from "@/features/account/types/accountPage.types";

export function ProfileSection({
  section,
  profile,
  profileStatus,
  saving,
  onProfileChange,
}: ProfileSectionProps): ReactElement {
  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--profile"
      subtitle="Atualize seus dados de identificação e preferências de localidade."
    >
      <Grid container spacing={1.25}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppInput
            id="profileName"
            label="Nome completo"
            type="text"
            autoComplete="name"
            value={profile.name}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onProfileChange("name", event.target.value)}
            required
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppInput
            id="profileLang"
            select
            label="Idioma"
            value={profile.lang}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onProfileChange("lang", event.target.value)}
          >
            <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
            <MenuItem value="en-US">English (US)</MenuItem>
          </AppInput>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppInput
            id="profileTimezone"
            select
            label="Fuso horário"
            value={profile.timezone}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onProfileChange("timezone", event.target.value)}
          >
            <MenuItem value="America/Sao_Paulo">America/Sao_Paulo</MenuItem>
            <MenuItem value="America/Manaus">America/Manaus</MenuItem>
            <MenuItem value="America/Recife">America/Recife</MenuItem>
          </AppInput>
        </Grid>
      </Grid>

      <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
        {profileStatus ? (
          <Typography id="profileStatus" role="status" aria-live="polite" color="success.main">
            {profileStatus}
          </Typography>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Salve para aplicar as atualizações do perfil.
          </Typography>
        )}
        <AppButton id="saveProfileBtn" action="primary" type="submit" disabled={saving}>
          Salvar perfil
        </AppButton>
      </ActionBar>
    </SettingsSectionCard>
  );
}

