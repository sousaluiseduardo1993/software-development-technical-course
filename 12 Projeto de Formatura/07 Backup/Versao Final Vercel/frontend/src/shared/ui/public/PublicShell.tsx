import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LoginRoundedIcon from "@mui/icons-material/LoginRounded";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import PersonAddRoundedIcon from "@mui/icons-material/PersonAddRounded";
import { useMemo, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate, type Location } from "react-router-dom";
import {
  AppBar,
  Avatar,
  Chip,
  Divider,
  IconButton,
  List,
  ListItemText,
  Stack,
  SwipeableDrawer,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { AppContainer } from "@/shared/components";
import { ActionButton, AppBox } from "@/shared/ui/system";
import { ROUTES } from "@/shared/navigation/routes";
import { APP_CONFIG } from "@/shared/constants/appConfig";
import { getRuntimeConfig } from "@/services/config/runtime";
import {
  LANDING_SECTION_SET,
  MARKETING_LINKS,
  SOCIAL_LINKS,
  STUDENT_ENTRY_ROUTE,
  type MarketingSectionId,
  type PublicShellVariant,
} from "@/shared/ui/public/publicShell.constants";
import {
  getPublicBrandAvatarSx,
  getPublicBrandLinkSx,
  getPublicBrandTitleSx,
  getPublicDesktopAuthButtonBaseSx,
  getPublicDrawerPaperSx,
  getPublicFooterSx,
  getPublicHeaderSx,
  getPublicMobileToggleSx,
  getPublicNavButtonSx,
  getPublicShellRootSx,
  getPublicUi,
} from "@/shared/ui/public/publicUi";
import { getAppTokens } from "@/theme/runtime";
import { buildLandingSectionHref, scrollToLandingSection } from "@/shared/navigation/publicNavigation";
import { useMobileDrawerLifecycle } from "@/shared/hooks/useMobileDrawerLifecycle";

export type PublicShellProps = {
  children: ReactNode;
  variant?: PublicShellVariant;
  showMarketingLinks?: boolean;
  showAuthCta?: boolean;
};

type MobileAuthLinksProps = {
  onNavigate: () => void;
};
const PublicShellRoot = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "shellVariant",
})<{ shellVariant: PublicShellVariant }>(({ theme, shellVariant }) =>
  theme.unstable_sx(getPublicShellRootSx(theme, shellVariant))
);

const PublicHeader = styled(AppBar, {
  shouldForwardProp: (prop) => prop !== "shellVariant",
})<{ shellVariant: PublicShellVariant }>(({ theme, shellVariant }) =>
  theme.unstable_sx(getPublicHeaderSx(theme, shellVariant))
);

const PublicHeaderContainer = styled(AppContainer)(({ theme }) => ({
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  [theme.breakpoints.up("sm")]: {
    paddingLeft: theme.spacing(3),
    paddingRight: theme.spacing(3),
  },
}));

const PublicHeaderToolbar = styled(Toolbar)(({ theme }) => ({
  minHeight: 64,
  paddingTop: 12,
  paddingBottom: 12,
  paddingLeft: 0,
  paddingRight: 0,
  gap: 16,
  width: "100%",
  "& > *": {
    minWidth: 0,
  },
  [theme.breakpoints.down("md")]: {
    justifyContent: "flex-start",
    gap: 8,
  },
  [theme.breakpoints.up("md")]: {
    minHeight: 70,
  },
}));

const PublicBrandLink = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "shellVariant",
})<{ shellVariant: PublicShellVariant }>(({ theme, shellVariant }) =>
  theme.unstable_sx(getPublicBrandLinkSx(theme, shellVariant))
);

const PublicBrandAvatar = styled(Avatar)(({ theme }) => theme.unstable_sx(getPublicBrandAvatarSx(theme)));

const PublicBrandTextWrap = styled(AppBox)({
  minWidth: 0,
  display: "block",
  maxWidth: "100%",
});

const PublicBrandTitle = styled(Typography)(({ theme }) => theme.unstable_sx(getPublicBrandTitleSx(theme)));

const PublicDesktopNav = styled(Stack, {
  shouldForwardProp: (prop) => prop !== "isMobileNav",
})<{ isMobileNav: boolean }>(({ isMobileNav }) => ({
  display: isMobileNav ? "none" : "inline-flex",
  flexGrow: 1,
  justifyContent: "center",
}));

const PublicNavButton = styled(ActionButton, {
  shouldForwardProp: (prop) => prop !== "active" && prop !== "shellVariant",
})<{ active: boolean; shellVariant: PublicShellVariant }>(({ theme, active, shellVariant }) =>
  theme.unstable_sx(getPublicNavButtonSx(theme, active, shellVariant))
);

const PublicDesktopAuthWrap = styled(AppBox)(({ theme }) => ({
  display: "none",
  [theme.breakpoints.up("md")]: {
    display: "inline-flex",
  },
}));

const PublicMobileMenuButton = styled(IconButton, {
  shouldForwardProp: (prop) => prop !== "isMobileNav",
})<{ isMobileNav: boolean }>(({ theme, isMobileNav }) => ({
  display: isMobileNav ? "inline-flex" : "none",
  ...theme.unstable_sx(getPublicMobileToggleSx(theme)),
}));

const PublicHeaderOffset = styled("div")(({ theme }) => ({
  height: `${getPublicUi(theme).headerOffset.xs}px`,
  [theme.breakpoints.up("md")]: {
    height: `${getPublicUi(theme).headerOffset.md}px`,
  },
}));

const PublicMobileDrawer = styled(SwipeableDrawer, {
  shouldForwardProp: (prop) => prop !== "isMobileNav",
})<{ isMobileNav: boolean }>(({ theme, isMobileNav }) => ({
  display: isMobileNav ? "block" : "none",
  "& .MuiDrawer-paper": {
    ...theme.unstable_sx(getPublicDrawerPaperSx(theme)),
  },
}));

const PublicDrawerInner = styled(AppBox)(({ theme }) => ({
  padding: theme.spacing(3),
}));

const PublicDrawerHeader = styled(Stack)(({ theme }) => ({
  marginBottom: theme.spacing(2.5),
}));

const PublicDrawerBrand = styled(Stack)({
  minWidth: 0,
  maxWidth: "calc(100% - 52px)",
});

const PublicMobileList = styled(List)(({ theme }) => ({
  padding: 0,
  display: "grid",
  gap: theme.spacing(1.15),
}));

const PublicMobileListItem = styled(AppBox)({
  listStyle: "none",
});

const PublicMobileListLink = styled(Link, {
  shouldForwardProp: (prop) => prop !== "active",
})<{ active: boolean }>(({ theme, active }) => {
  const ui = getPublicUi(theme);
  return {
    display: "flex",
    alignItems: "center",
    minHeight: getAppTokens(theme).touch.minTarget,
    paddingInline: theme.spacing(2),
    paddingBlock: theme.spacing(1.2),
    borderRadius: ui.radius.md,
    border: "1px solid",
    borderColor: active ? ui.borderColor.strong : ui.borderColor.soft,
    backgroundColor: active
      ? "var(--mui-palette-action-selected)"
      : "var(--mui-palette-background-paper)",
    backgroundImage: "none",
    transition: ui.transition.smooth,
    color: "inherit",
    textDecoration: "none",
    "&:hover": {
      borderColor: ui.borderColor.strong,
      backgroundColor: "var(--mui-palette-action-selected)",
    },
  };
});

const PublicMain = styled(AppBox)({
  flexGrow: 1,
  minWidth: 0,
  display: "grid",
  alignContent: "start",
});

const PublicFooter = styled(AppBox, {
  shouldForwardProp: (prop) => prop !== "shellVariant",
})<{ shellVariant: PublicShellVariant }>(({ theme, shellVariant }) =>
  theme.unstable_sx(getPublicFooterSx(theme, shellVariant))
);

const PublicFooterContainer = styled(AppContainer)(({ theme }) => ({
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
  [theme.breakpoints.up("md")]: {
    paddingTop: theme.spacing(5),
    paddingBottom: theme.spacing(5),
  },
}));

const PublicFooterGrid = styled(AppBox)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr",
  gap: theme.spacing(3),
  [theme.breakpoints.up("sm")]: {
    gridTemplateColumns: "1fr 1fr",
  },
  [theme.breakpoints.up("md")]: {
    gridTemplateColumns: "1.6fr 1fr 1fr",
  },
}));

const PublicFooterBrandTitle = styled(Typography)({
  marginBottom: 0,
  lineHeight: 1.1,
});

const PublicFooterBrandHeading = styled(Stack)(({ theme }) => ({
  marginBottom: theme.spacing(1),
}));

const PublicFooterBrandCopy = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(1.25),
  maxWidth: 420,
}));

const PublicFooterContactButton = styled(ActionButton)({
  paddingLeft: 0,
  paddingRight: 0,
});

const PublicFooterSectionLabel = styled(Typography)({
  letterSpacing: 1.2,
});

const PublicFooterLinks = styled(Stack, {
  shouldForwardProp: (prop) => prop !== "shellVariant",
})<{ shellVariant: PublicShellVariant }>(({ theme, shellVariant }) => ({
  marginTop: theme.spacing(0.5),
  ...(shellVariant === "landing"
    ? {
        display: "grid",
        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
        columnGap: theme.spacing(1.5),
        rowGap: theme.spacing(0.5),
      }
    : {}),
}));

const PublicFooterLinkButton = styled(ActionButton)({
  justifyContent: "flex-start",
  paddingLeft: 0,
  paddingRight: 0,
});

const PublicFooterSocials = styled(Stack)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

const PublicFooterSocialChip = styled(Chip)(({ theme }) => ({
  borderRadius: getPublicUi(theme).radius.lg,
}));

const PublicFooterSocialLink = styled(AppBox)({
  textDecoration: "none",
});

const PublicFooterDivider = styled(Divider)(({ theme }) => ({
  marginTop: theme.spacing(2.5),
  marginBottom: theme.spacing(2.5),
}));

const PublicDrawerDivider = styled(Divider)(({ theme }) => ({
  marginTop: theme.spacing(2),
  marginBottom: theme.spacing(2),
}));

const PublicFooterBottom = styled(Stack)({});

const DesktopAuthLinksRoot = styled(Stack)({
  display: "inline-flex",
});

const DesktopSignInButton = styled(ActionButton)(({ theme }) => ({
  ...theme.unstable_sx(getPublicDesktopAuthButtonBaseSx(theme)),
  paddingLeft: theme.spacing(2),
  paddingRight: theme.spacing(2),
  color: "var(--mui-palette-text-primary)",
  "&.active": {
    border: "1px solid",
    borderColor: getPublicUi(theme).borderColor.soft,
    backgroundColor:
      "color-mix(in srgb, var(--mui-palette-primary-main) 12%, var(--mui-palette-background-paper))",
  },
  "&:hover": {
    backgroundColor: "var(--mui-palette-action-hover)",
  },
}));

const DesktopSignUpButton = styled(ActionButton)(({ theme }) => ({
  ...theme.unstable_sx(getPublicDesktopAuthButtonBaseSx(theme)),
  paddingLeft: theme.spacing(2.7),
  paddingRight: theme.spacing(2.7),
  boxShadow: getPublicUi(theme).shadow.authCta,
}));

const MobileAuthButtons = styled(Stack)({});

const MobileSignInButton = styled(ActionButton)(({ theme }) => ({
  borderRadius: getPublicUi(theme).radius.lg,
  minHeight: getAppTokens(theme).touch.minTarget,
}));

const MobileSignUpButton = styled(ActionButton)(({ theme }) => ({
  borderRadius: getPublicUi(theme).radius.lg,
  minHeight: getAppTokens(theme).touch.minTarget,
}));

function resolveActiveLandingSection(location: Location): "" | MarketingSectionId {
  if (location.pathname !== ROUTES.landing) return "";

  const rawHash = String(location.hash || "")
    .replace(/^#/, "")
    .trim()
    .toLowerCase();

  if (!rawHash) return "inicio";
  return LANDING_SECTION_SET.has(rawHash as MarketingSectionId)
    ? (rawHash as MarketingSectionId)
    : "inicio";
}

function DesktopAuthLinks() {
  return (
    <DesktopAuthLinksRoot direction="row" spacing={1}>
      <DesktopSignInButton component={NavLink} to={STUDENT_ENTRY_ROUTE} action="quiet">
        Entrar
      </DesktopSignInButton>
      <DesktopSignUpButton component={NavLink} to={ROUTES.register} action="primary">
        Cadastrar
      </DesktopSignUpButton>
    </DesktopAuthLinksRoot>
  );
}

function MobileAuthLinks({ onNavigate }: MobileAuthLinksProps) {
  return (
    <MobileAuthButtons spacing={1}>
      <MobileSignInButton
        component={NavLink}
        to={STUDENT_ENTRY_ROUTE}
        action="secondary"
        startIcon={<LoginRoundedIcon />}
        onClick={onNavigate}
      >
        Entrar
      </MobileSignInButton>
      <MobileSignUpButton
        component={NavLink}
        to={ROUTES.register}
        action="primary"
        startIcon={<PersonAddRoundedIcon />}
        onClick={onNavigate}
      >
        Cadastrar
      </MobileSignUpButton>
    </MobileAuthButtons>
  );
}

export function PublicShell({
  children,
  variant = "default",
  showMarketingLinks = true,
  showAuthCta = true,
}: PublicShellProps) {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navToggleRef = useRef<HTMLButtonElement>(null);
  const firstDrawerActionRef = useRef<HTMLAnchorElement>(null);
  const isMobileNav = useMediaQuery(
    theme.breakpoints.down(tokens.responsive.publicDrawerDown || "md")
  );
  const { drawerProps, closeDrawer, toggleDrawer } = useMobileDrawerLifecycle({
    isMobileNav,
    open: mobileOpen,
    setOpen: setMobileOpen,
    restoreFocusRef: navToggleRef,
    firstInteractiveRef: firstDrawerActionRef,
    closeDependencies: [location.pathname, location.hash],
  });

  const supportEmail = getRuntimeConfig().supportEmail;
  const activeLandingSection = resolveActiveLandingSection(location);

  const marketingLinks = useMemo<Array<{ label: string; sectionId: MarketingSectionId }>>(
    () =>
      showMarketingLinks
        ? MARKETING_LINKS
        : [{ label: "Início", sectionId: "inicio" }],
    [showMarketingLinks]
  );

  const mobileMarketingLinks = useMemo(
    () =>
      variant !== "landing" || marketingLinks.some((item) => item.sectionId === "inicio")
        ? marketingLinks
        : [{ label: "Início", sectionId: "inicio" as const }, ...marketingLinks],
    [marketingLinks, variant]
  );

  function navigateToLandingSection(sectionId: MarketingSectionId): void {
    const href = buildLandingSectionHref(sectionId);
    const sectionHash = href.includes("#") ? href.slice(href.indexOf("#")) : "#inicio";

    closeDrawer();

    if (location.pathname === ROUTES.landing) {
      if (location.hash !== sectionHash) {
        navigate(href);
      }
      window.requestAnimationFrame(() => {
        scrollToLandingSection(sectionId);
      });
      return;
    }

    navigate(href);
  }

  function handleLandingLinkClick(
    event: ReactMouseEvent<HTMLElement>,
    sectionId: MarketingSectionId
  ): void {
    event.preventDefault();
    navigateToLandingSection(sectionId);
  }

  const year = new Date().getFullYear();

  return (
    <PublicShellRoot
      className="public-shell"
      data-public-variant={variant}
      shellVariant={variant}
      surface="page"
      density="comfortable"
    >
      <PublicHeader position="fixed" shellVariant={variant}>
        <PublicHeaderContainer maxWidth="lg">
          <PublicHeaderToolbar>
            <PublicBrandLink
              shellVariant={variant}
              component={Link}
              to={buildLandingSectionHref("inicio")}
              onClick={(event: ReactMouseEvent<HTMLElement>) => handleLandingLinkClick(event, "inicio")}
            >
              <PublicBrandAvatar
                variant="rounded"
                src={APP_CONFIG.brandIconSrc}
                alt="Saúde e Bem-Estar"
              />
              <PublicBrandTextWrap>
                <PublicBrandTitle variant="h6" noWrap fontWeight={700}>
                  Saúde e Bem-Estar
                </PublicBrandTitle>
              </PublicBrandTextWrap>
            </PublicBrandLink>

            <PublicDesktopNav
              role="navigation"
              direction="row"
              spacing={0.4}
              alignItems="center"
              isMobileNav={isMobileNav}
              aria-label="Navegação pública"
            >
              {marketingLinks.map((item) => {
                const isActive = activeLandingSection === item.sectionId;
                return (
                  <PublicNavButton
                    key={item.sectionId}
                    component={Link}
                    to={buildLandingSectionHref(item.sectionId)}
                    onClick={(event: ReactMouseEvent<HTMLElement>) =>
                      handleLandingLinkClick(event, item.sectionId)
                    }
                    active={isActive}
                    shellVariant={variant}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.label}
                  </PublicNavButton>
                );
              })}
            </PublicDesktopNav>

            {showAuthCta ? (
              <PublicDesktopAuthWrap>
                <DesktopAuthLinks />
              </PublicDesktopAuthWrap>
            ) : null}

            <PublicMobileMenuButton
              id="publicNavToggle"
              ref={navToggleRef}
              color="inherit"
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-controls="publicMobileNav"
              aria-expanded={mobileOpen ? "true" : "false"}
              aria-haspopup="menu"
              onClick={toggleDrawer}
              isMobileNav={isMobileNav}
            >
              {mobileOpen ? <CloseRoundedIcon /> : <MenuRoundedIcon />}
            </PublicMobileMenuButton>
          </PublicHeaderToolbar>
        </PublicHeaderContainer>
      </PublicHeader>

      <PublicHeaderOffset aria-hidden="true" />

      <PublicMobileDrawer id="publicMobileNav" anchor="left" isMobileNav={isMobileNav} {...drawerProps}>
        <PublicDrawerInner>
          <PublicDrawerHeader direction="row" alignItems="center" justifyContent="space-between">
            <PublicDrawerBrand direction="row" spacing={1.25} alignItems="center">
              <PublicBrandAvatar
                variant="rounded"
                src={APP_CONFIG.brandIconSrc}
                alt="Saúde e Bem-Estar"
              />
              <Typography variant="h6" noWrap fontWeight={700}>
                Saúde e Bem-Estar
              </Typography>
            </PublicDrawerBrand>
            <IconButton aria-label="Fechar menu" onClick={closeDrawer}>
              <CloseRoundedIcon />
            </IconButton>
          </PublicDrawerHeader>

          <PublicMobileList aria-label="Menu mobile">
            {mobileMarketingLinks.map((item, index) => {
              const isActive = activeLandingSection === item.sectionId;
              return (
                <PublicMobileListItem key={item.sectionId} component="li">
                  <PublicMobileListLink
                    ref={index === 0 ? firstDrawerActionRef : undefined}
                    to={buildLandingSectionHref(item.sectionId)}
                    onClick={(event: ReactMouseEvent<HTMLElement>) =>
                      handleLandingLinkClick(event, item.sectionId)
                    }
                    active={isActive}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700 }} />
                  </PublicMobileListLink>
                </PublicMobileListItem>
              );
            })}
          </PublicMobileList>

          {showAuthCta ? (
            <>
              <PublicDrawerDivider />
              <MobileAuthLinks onNavigate={closeDrawer} />
            </>
          ) : null}
        </PublicDrawerInner>
      </PublicMobileDrawer>

      <PublicMain component="main" className="public-shell-main" density="comfortable">
        {children}
      </PublicMain>

      <PublicFooter component="footer" surface="footer" shellVariant={variant}>
        <PublicFooterContainer maxWidth="lg">
          <PublicFooterGrid>
            <AppBox>
              <PublicFooterBrandHeading direction="row" spacing={1.25} alignItems="center">
                <PublicBrandAvatar
                  variant="rounded"
                  src={APP_CONFIG.brandIconSrc}
                  alt="Saúde e Bem-Estar"
                />
                <PublicFooterBrandTitle variant="h6">Saúde e Bem-Estar</PublicFooterBrandTitle>
              </PublicFooterBrandHeading>
              <PublicFooterBrandCopy color="text.secondary">
                Planejamento de hábitos, treinos, refeições e rotina em uma plataforma integrada.
              </PublicFooterBrandCopy>
              <PublicFooterContactButton component="a" href={`mailto:${supportEmail}`} action="quiet">
                {supportEmail}
              </PublicFooterContactButton>
            </AppBox>

            <AppBox>
              <PublicFooterSectionLabel variant="overline" color="text.secondary">
                Navegação
              </PublicFooterSectionLabel>
              <PublicFooterLinks spacing={variant === "landing" ? 0 : 0.5} shellVariant={variant}>
                {variant === "landing" ? (
                  [{ label: "Início", sectionId: "inicio" as const }, ...MARKETING_LINKS].map(
                    (item) => (
                      <PublicFooterLinkButton
                        key={item.sectionId}
                        component={Link}
                        to={buildLandingSectionHref(item.sectionId)}
                        onClick={(event: ReactMouseEvent<HTMLElement>) =>
                          handleLandingLinkClick(event, item.sectionId)
                        }
                        action="quiet"
                      >
                        {item.label}
                      </PublicFooterLinkButton>
                    )
                  )
                ) : (
                  <>
                    <PublicFooterLinkButton
                      component={Link}
                      to={buildLandingSectionHref("inicio")}
                      onClick={(event: ReactMouseEvent<HTMLElement>) =>
                        handleLandingLinkClick(event, "inicio")
                      }
                      action="quiet"
                    >
                      Início
                    </PublicFooterLinkButton>
                    <PublicFooterLinkButton
                      component={Link}
                      to={buildLandingSectionHref("planos")}
                      onClick={(event: ReactMouseEvent<HTMLElement>) =>
                        handleLandingLinkClick(event, "planos")
                      }
                      action="quiet"
                    >
                      Planos
                    </PublicFooterLinkButton>
                    <PublicFooterLinkButton component={Link} to={STUDENT_ENTRY_ROUTE} action="quiet">
                      Entrar
                    </PublicFooterLinkButton>
                    <PublicFooterLinkButton component={Link} to={ROUTES.register} action="quiet">
                      Cadastrar
                    </PublicFooterLinkButton>
                  </>
                )}
              </PublicFooterLinks>
            </AppBox>

            <AppBox>
              <PublicFooterSectionLabel variant="overline" color="text.secondary">
                Redes
              </PublicFooterSectionLabel>
              <PublicFooterSocials direction="row" flexWrap="wrap" gap={1}>
                {SOCIAL_LINKS.map((item) => (
                  <PublicFooterSocialLink
                    key={item.label}
                    component="a"
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <PublicFooterSocialChip label={item.label} clickable />
                  </PublicFooterSocialLink>
                ))}
              </PublicFooterSocials>
            </AppBox>
          </PublicFooterGrid>

          <PublicFooterDivider />

          <PublicFooterBottom
            direction={{ xs: "column", md: "row" }}
            spacing={1.5}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Typography color="text.secondary" variant="body2">
              {year} Saúde e Bem-Estar. Todos os direitos reservados. Desenvolvido por Luis Eduardo de
              Sousa
            </Typography>
            <ActionButton component={Link} to={STUDENT_ENTRY_ROUTE} action="secondary" size="small">
              Área do aluno
            </ActionButton>
          </PublicFooterBottom>
        </PublicFooterContainer>
      </PublicFooter>
    </PublicShellRoot>
  );
}




