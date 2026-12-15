import { memo, type ReactElement } from "react";
import { Typography } from "@/shared/ui/mui";
import { EntityListRoot } from "@/shared/ui/dashboard/EntityListRoot";
import { ActionBar, AppButton, AppStack, SettingsSectionCard } from "@/shared/components";
import { formatDateTime } from "@/shared/utils/date";
import type { SessionsSectionProps } from "@/features/account/types/accountPage.types";

function SessionsSectionComponent({
  section,
  sessions,
  refreshingSessions,
  closingAllSessions,
  closingSessionId,
  onCloseSession,
  onRefreshSessions,
  onCloseAllSessions,
}: SessionsSectionProps): ReactElement {
  const activeSessions = sessions?.filter((session) => session.active) || [];

  return (
    <SettingsSectionCard
      section={section}
      className="dashboard-account-section-card dashboard-account-section-card--security"
      subtitle="Gerencie dispositivos conectados e encerre acessos que não reconhece."
    >
      <EntityListRoot id="sessionsList" variant="mini" ariaLive="polite">
        {activeSessions.length ? (
          activeSessions.map((session) => {
            const isClosing = closingSessionId === String(session.id);

            return (
              <AppStack
                key={String(session.id)}
                component="li"
                className="dashboard-list-item dashboard-account-item-card"
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ md: "center" }}
                spacing={1}
              >
                <AppStack>
                  <Typography fontWeight={700}>
                    {session.device || "Dispositivo"}{session.current ? " (sessão atual)" : ""}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" className="dashboard-inline-meta">
                    {[
                      session.browser || "Browser",
                      session.ip || "IP",
                      session.lastActive
                        ? `Última atividade: ${formatDateTime(session.lastActive)}`
                        : "",
                    ]
                      .filter(Boolean)
                      .join(" - ")}
                  </Typography>
                </AppStack>

                <AppButton
                  type="button"
                  action="destructive"
                  disabled={session.current || refreshingSessions || closingAllSessions || isClosing}
                  data-session-id={String(session.id)}
                  onClick={() => onCloseSession(session.id)}
                >
                  {session.current ? "Sessão atual" : "Encerrar"}
                </AppButton>
              </AppStack>
            );
          })
        ) : (
          <Typography component="li" color="text.secondary">
            Nenhuma sessão ativa encontrada.
          </Typography>
        )}
      </EntityListRoot>

      <ActionBar className="dashboard-account-card-foot" direction={{ xs: "column", md: "row" }}>
        <AppButton
          id="refreshSessionsBtn"
          action="secondary"
          type="button"
          disabled={refreshingSessions || closingAllSessions}
          onClick={onRefreshSessions}
        >
          Atualizar sessões
        </AppButton>
        <AppButton
          id="logoutAllSessionsBtn"
          action="destructive"
          type="button"
          disabled={refreshingSessions || closingAllSessions}
          onClick={onCloseAllSessions}
        >
          Encerrar outras sessões
        </AppButton>
      </ActionBar>
    </SettingsSectionCard>
  );
}

export const SessionsSection = memo(SessionsSectionComponent);
SessionsSection.displayName = "SessionsSection";

