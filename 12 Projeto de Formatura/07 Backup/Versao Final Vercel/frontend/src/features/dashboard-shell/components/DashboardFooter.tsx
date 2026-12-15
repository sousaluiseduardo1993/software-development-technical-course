import HelpOutlineRoundedIcon from "@/shared/ui/icons/HelpOutlineRounded";
import { Link as MuiLink, Typography } from "@/shared/ui/mui";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { AppBox, AppButton, AppStack, FormDialog } from "@/shared/components";
import { getRuntimeConfig } from "@/services/config/runtime";
import { ROUTES } from "@/shared/navigation/routes";

export function DashboardFooter({ isAdmin = false }) {
  const [supportOpen, setSupportOpen] = useState(false);
  const supportEmail = getRuntimeConfig().supportEmail;

  return (
    <>
      <AppBox component="footer" className="dashboard-footer">
        <Typography variant="body2" color="text.secondary">
          Saúde e Bem-Estar · Painel operacional
        </Typography>

        <AppStack direction="row" spacing={1} alignItems="center" className="dashboard-footer-links">
          <AppButton component={NavLink} to={ROUTES.account} action="quiet" size="small">
            Conta
          </AppButton>
          {!isAdmin ? (
            <AppButton component={NavLink} to={ROUTES.export} action="quiet" size="small">
              Exportar
            </AppButton>
          ) : null}
          <AppButton
            type="button"
            action="quiet"
            size="small"
            startIcon={<HelpOutlineRoundedIcon />}
            onClick={() => setSupportOpen(true)}
          >
            Suporte
          </AppButton>
        </AppStack>
      </AppBox>

      <FormDialog
        overlayVariant={isAdmin ? "none" : "soft"}
        closeOnOverlayClick={!isAdmin}
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title="Suporte"
        maxWidth="xs"
        dialogProps={{ fullWidth: true }}
        actions={
          <AppButton type="button" action="primary" onClick={() => setSupportOpen(false)}>
            Fechar
          </AppButton>
        }
      >
        <AppStack spacing={1}>
          <Typography color="text.secondary" className="dashboard-support-copy">
            Nosso atendimento e suporte são realizados exclusivamente por e-mail.
          </Typography>
          <MuiLink href={`mailto:${supportEmail}`}>{supportEmail}</MuiLink>
        </AppStack>
      </FormDialog>
    </>
  );
}



