import { EntityListRoot } from "@/shared/ui/dashboard/EntityListRoot";
import {
  ActionBar,
  AppButton,
  SettingsSectionCard,
  AppStack,
  AppInput,
} from "@/shared/components";
import type { ChangeEvent, ReactElement } from "react";
import { Divider, Typography } from "@/shared/ui/mui";
import { formatDateTime } from "@/shared/utils/date";
import type { SecuritySectionProps } from "@/features/account/types/accountPage.types";

export function SecuritySection({
  section,
  account,
  passwordForm,
  changingPassword,
  clearingLoginHistory,
  onPasswordFormChange,
  onChangePassword,
  onClearLoginHistory,
}: SecuritySectionProps): ReactElement {
  const hasLoginHistory = Boolean(account?.security?.loginAudit?.length);

  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--security"
      subtitle="Gerencie credenciais e acompanhe o histórico de acesso."
    >
      <AppStack spacing={1.25} className="dashboard-account-security-form">
        <AppInput
          id="pwdCurrent"
          type="password"
          label="Senha atual"
          placeholder="******"
          autoComplete="current-password"
          value={passwordForm.current}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onPasswordFormChange("current", event.target.value)
          }
        />
        <AppInput
          id="pwdNew"
          type="password"
          label="Nova senha"
          autoComplete="new-password"
          value={passwordForm.next}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onPasswordFormChange("next", event.target.value)}
        />
        <AppInput
          id="pwdConfirm"
          type="password"
          label="Confirmar nova senha"
          autoComplete="new-password"
          value={passwordForm.confirm}
          onChange={(event: ChangeEvent<HTMLInputElement>) =>
            onPasswordFormChange("confirm", event.target.value)
          }
        />

        <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
          <Typography variant="body2" color="text.secondary">
            Use uma senha forte e diferente da atual.
          </Typography>
          <AppButton
            id="changePasswordBtn"
            action="primary"
            type="button"
            disabled={changingPassword}
            onClick={onChangePassword}
          >
            Alterar senha
          </AppButton>
        </ActionBar>
      </AppStack>

      <Divider />

      <AppStack spacing={1}>
        <ActionBar direction={{ xs: "column", md: "row" }}>
          <Typography variant="subtitle2" color="text.secondary">
            Últimos logins
          </Typography>
          <AppButton
            id="clearLoginHistoryBtn"
            action="secondary"
            type="button"
            disabled={!hasLoginHistory || clearingLoginHistory}
            onClick={onClearLoginHistory}
          >
            Limpar histórico
          </AppButton>
        </ActionBar>
        <EntityListRoot id="loginAudit" variant="mini">
          {account?.security?.loginAudit?.length ? (
            account.security.loginAudit.map((item) => (
              <AppStack
                key={`${item.id || item.device}_${item.date || ""}`}
                component="li"
                className="dashboard-list-item dashboard-account-item-card"
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ md: "center" }}
                spacing={1}
              >
                <AppStack>
                  <Typography fontWeight={700}>{item.device || "Dispositivo"}</Typography>
                  <Typography variant="body2" color="text.secondary" className="dashboard-inline-meta">
                    {[item.location || "Local", item.date ? formatDateTime(item.date) : ""]
                      .filter(Boolean)
                      .join(" - ")}
                  </Typography>
                </AppStack>
                <Typography variant="caption" color="text.secondary">
                  {item.status || "Ok"}
                </Typography>
              </AppStack>
            ))
          ) : (
            <Typography component="li" color="text.secondary">
              Sem registro de login recente.
            </Typography>
          )}
        </EntityListRoot>
      </AppStack>
    </SettingsSectionCard>
  );
}

