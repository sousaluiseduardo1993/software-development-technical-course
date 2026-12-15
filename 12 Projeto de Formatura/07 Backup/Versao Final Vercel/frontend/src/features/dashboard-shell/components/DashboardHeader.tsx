import { styled } from "@/shared/ui/mui/styles";
import { AppBox, AppStack } from "@/shared/components";
import type { ReactElement } from "react";
import type { RefObject } from "react";
import CloseRoundedIcon from "@/shared/ui/icons/CloseRounded";
import DarkModeRoundedIcon from "@/shared/ui/icons/DarkModeRounded";
import LightModeRoundedIcon from "@/shared/ui/icons/LightModeRounded";
import LogoutRoundedIcon from "@/shared/ui/icons/LogoutRounded";
import MenuRoundedIcon from "@/shared/ui/icons/MenuRounded";
import { AppBar, IconButton, Toolbar, Tooltip, Typography } from "@/shared/ui/mui";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import {
  dashboardDangerIconButtonSx,
  dashboardHeaderIconButtonSx,
} from "@/features/dashboard-shell/components/dashboardStyleUtils";

type DashboardHeaderProps = {
  isMobileNav: boolean;
  navOpen: boolean;
  navToggleRef: RefObject<HTMLButtonElement | null>;
  routeTitle: string;
  userName: string;
  themeMode: "light" | "dark";
  onToggleNav: () => void;
  onToggleTheme: () => void;
  onLogout: () => void;
};

const DashboardHeaderIconButton = styled(IconButton)(dashboardHeaderIconButtonSx);
const DashboardHeaderDangerButton = styled(IconButton)(({ theme }) => ({
  ...dashboardHeaderIconButtonSx,
  ...dashboardDangerIconButtonSx,
  color: theme.palette.error.main,
}));

export function DashboardHeader({
  isMobileNav,
  navOpen,
  navToggleRef,
  routeTitle,
  userName,
  themeMode,
  onToggleNav,
  onToggleTheme,
  onLogout,
}: DashboardHeaderProps): ReactElement {
  return (
    <AppBar position="sticky" color="inherit" elevation={0} className="dashboard-header">
      <Toolbar className="dashboard-header-toolbar">
        {isMobileNav ? (
          <DashboardHeaderIconButton
            id="navToggle"
            ref={navToggleRef}
            aria-label={navOpen ? "Fechar menu principal" : "Abrir menu principal"}
            aria-controls="sideNav"
            aria-expanded={navOpen ? "true" : "false"}
            aria-haspopup="menu"
            onClick={onToggleNav}
          >
            {navOpen ? <CloseRoundedIcon /> : <MenuRoundedIcon />}
          </DashboardHeaderIconButton>
        ) : null}

        <AppBox className="dashboard-header-title-wrap">
          <Typography variant="overline" color="text.secondary" className="dashboard-overline">
            {DASHBOARD_COPY.layout.sectionOverline}
          </Typography>
          <Typography id="viewTitle" variant="h5" noWrap>
            {routeTitle}
          </Typography>
        </AppBox>

        <AppStack direction="row" spacing={1} alignItems="center" className="dashboard-header-actions">
          <Typography
            id="userLabel"
            variant="body2"
            color="text.secondary"
            className="dashboard-header-user"
          >
            {userName}
          </Typography>

          <Tooltip title={themeMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}>
            <DashboardHeaderIconButton
              id="themeToggle"
              aria-label={themeMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
              onClick={onToggleTheme}
            >
              {themeMode === "dark" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
            </DashboardHeaderIconButton>
          </Tooltip>

          <Tooltip title="Sair">
            <DashboardHeaderDangerButton id="btnLogout" aria-label="Sair" onClick={onLogout}>
              <LogoutRoundedIcon />
            </DashboardHeaderDangerButton>
          </Tooltip>
        </AppStack>
      </Toolbar>
    </AppBar>
  );
}
