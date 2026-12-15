import { memo, type ChangeEvent, type ReactElement } from "react";
import {
  Checkbox, FormControl, FormControlLabel, FormLabel, Grid, MenuItem, Select, Typography, } from "@/shared/ui/mui";
import type { SelectChangeEvent } from "@/shared/ui/mui/Select";
import { AppStack, ActionBar, AppButton, SettingsSectionCard } from "@/shared/components";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import type { NotificationPrefsSectionProps } from "@/features/account/types/accountPage.types";
import type { NotificationCategoryKey, NotificationChannelKey } from "@/features/account/types/account.constants";

function NotificationPrefsSectionComponent({
  section,
  channelFields,
  categoryFields,
  prefs,
  prefStatus,
  savingPrefs,
  onToggleChannel,
  onToggleCategory,
  onFrequencyChange,
  onSavePrefs,
}: NotificationPrefsSectionProps): ReactElement {
  const createChannelToggleHandler =
    (key: NotificationChannelKey) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      onToggleChannel(key, event.target.checked);
    };

  const createCategoryToggleHandler =
    (key: NotificationCategoryKey) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      onToggleCategory(key, event.target.checked);
    };

  const handleFrequencyChange = (event: SelectChangeEvent<string>): void => {
    onFrequencyChange(event.target.value);
  };

  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--notifications"
      subtitle="Defina como deseja receber avisos e atualizações da conta."
      contentClassName="dashboard-card-content"
    >
      <Grid container spacing={{ xs: 1.25, md: 1.5 }} className="dashboard-account-preference-grid">
        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl component="fieldset" className="dashboard-account-preference-group">
            <FormLabel component="legend">Canais</FormLabel>
            <AppStack>
              {channelFields.map((field) => (
                <FormControlLabel
                  key={field.id}
                  control={
                    <Checkbox
                      id={field.id}
                      checked={Boolean(prefs.channels[field.key])}
                      onChange={createChannelToggleHandler(field.key)}
                    />
                  }
                  label={field.label}
                />
              ))}
            </AppStack>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl component="fieldset" className="dashboard-account-preference-group">
            <FormLabel component="legend">Categorias</FormLabel>
            <AppStack>
              {categoryFields.map((field) => (
                <FormControlLabel
                  key={field.id}
                  control={
                    <Checkbox
                      id={field.id}
                      checked={Boolean(prefs.categories[field.key])}
                      onChange={createCategoryToggleHandler(field.key)}
                    />
                  }
                  label={field.label}
                />
              ))}
            </AppStack>
          </FormControl>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <FormControl className="dashboard-account-preference-group">
            <FormLabel id="notifFrequencyLabel">{DASHBOARD_COPY.settings.frequency.label}</FormLabel>
            <Select
              id="notifFrequency"
              name="notifFrequency"
              labelId="notifFrequencyLabel"
              value={prefs.frequency}
              onChange={handleFrequencyChange}
            >
              <MenuItem value="instant">{DASHBOARD_COPY.settings.frequency.instant}</MenuItem>
              <MenuItem value="daily">{DASHBOARD_COPY.settings.frequency.daily}</MenuItem>
              <MenuItem value="weekly">{DASHBOARD_COPY.settings.frequency.weekly}</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
        {prefStatus ? (
          <Typography id="notificationPrefsStatus" role="status" aria-live="polite" color="success.main">
            {prefStatus}
          </Typography>
        ) : (
          <Typography variant="body2" color="text.secondary">
            Salve para aplicar as novas preferências de notificações.
          </Typography>
        )}

        <AppButton
          id="saveNotificationPrefsBtn"
          action="primary"
          type="button"
          disabled={savingPrefs}
          onClick={onSavePrefs}
        >
          {DASHBOARD_COPY.settings.savePreferences}
        </AppButton>
      </ActionBar>
    </SettingsSectionCard>
  );
}

export const NotificationPrefsSection = memo(NotificationPrefsSectionComponent);
NotificationPrefsSection.displayName = "NotificationPrefsSection";

