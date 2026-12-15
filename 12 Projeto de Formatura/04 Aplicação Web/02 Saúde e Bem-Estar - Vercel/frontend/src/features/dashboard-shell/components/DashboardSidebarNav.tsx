import { useRef } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Avatar,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  SwipeableDrawer,
  Toolbar,
  Typography,
} from "@/shared/ui/mui";
import { styled } from "@/shared/ui/mui/styles";
import { AppBox } from "@/shared/components";
import { APP_CONFIG } from "@/shared/constants/appConfig";
import { DASHBOARD_NAV_ITEMS, ROUTES } from "@/shared/navigation/routes";
import { preloadDashboardRoute } from "@/shared/navigation/routePreloader";
import { useAuth } from "@/shared/auth/AuthProvider";
import {
  dashboardNavAvatarSx,
  dashboardNavBrandSx,
  dashboardNavBrandTitleSx,
  dashboardNavContentSx,
  dashboardNavItemSx,
  dashboardNavListSx,
  dashboardNavToolbarSx,
  dashboardSidebarDrawerPaperSx,
} from "@/features/dashboard-shell/components/dashboardStyleUtils";
import { useMobileDrawerLifecycle } from "@/shared/hooks/useMobileDrawerLifecycle";

const DRAWER_WIDTH = 270;

type DashboardRouteMeta = {
  key: string;
};

type DashboardSidebarNavProps = {
  isMobileNav: boolean;
  navOpen: boolean;
  getRouteMeta: (pathname: string) => DashboardRouteMeta;
  onSetNavOpen: Dispatch<SetStateAction<boolean>>;
  restoreFocusRef: RefObject<HTMLElement | null>;
  closeRouteKey: string;
};

type NavContentProps = {
  getRouteMeta: (pathname: string) => DashboardRouteMeta;
  onCloseNav: () => void;
  firstInteractiveRef?: RefObject<HTMLAnchorElement | null>;
};

type DashboardNavItem = (typeof DASHBOARD_NAV_ITEMS)[number];

const DashboardNavContent = styled(AppBox)(dashboardNavContentSx);
const DashboardNavToolbar = styled(Toolbar)(({ theme }) => theme.unstable_sx(dashboardNavToolbarSx));
const DashboardNavBrandLink = styled(AppBox)(({ theme }) => theme.unstable_sx(dashboardNavBrandSx(theme)));
const DashboardNavBrandAvatar = styled(Avatar)(({ theme }) =>
  theme.unstable_sx(dashboardNavAvatarSx(theme))
);
const DashboardNavBrandTextWrap = styled(AppBox)({
  minWidth: 0,
  display: "block",
  maxWidth: "100%",
});
const DashboardNavBrandTitle = styled(Typography)(({ theme }) =>
  theme.unstable_sx(dashboardNavBrandTitleSx(theme))
);
const DashboardNavList = styled(List)(({ theme }) => theme.unstable_sx(dashboardNavListSx)) as typeof List;
const DashboardNavItemButton = styled(ListItemButton)(({ theme }) =>
  theme.unstable_sx(dashboardNavItemSx)
) as typeof ListItemButton;

const MobileSidebarDrawer = styled(SwipeableDrawer)({
  "& .MuiDrawer-paper": {
    width: DRAWER_WIDTH,
    ...dashboardSidebarDrawerPaperSx,
  },
});

const DesktopSidebarDrawer = styled(Drawer)({
  width: DRAWER_WIDTH,
  flexShrink: 0,
  "& .MuiDrawer-paper": {
    width: DRAWER_WIDTH,
    ...dashboardSidebarDrawerPaperSx,
  },
});

function isDashboardNavItem(item: DashboardNavItem | undefined): item is DashboardNavItem {
  return Boolean(item);
}

function NavContent({ getRouteMeta, onCloseNav, firstInteractiveRef }: NavContentProps) {
  const { user } = useAuth();
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";
  const navItems: DashboardNavItem[] = isAdmin
    ? [ROUTES.appAdmin, ROUTES.account]
        .map((route) => DASHBOARD_NAV_ITEMS.find((item) => item.to === route))
        .filter(isDashboardNavItem)
    : DASHBOARD_NAV_ITEMS.filter((item) => !item.requiresAdmin);
  const brandRoute = isAdmin ? ROUTES.appAdmin : ROUTES.appHome;

  function preloadRoute(sectionKey: string): void {
    void preloadDashboardRoute(sectionKey).catch(() => undefined);
  }

  return (
    <DashboardNavContent className="dashboard-nav-content">
      <DashboardNavToolbar className="dashboard-nav-toolbar">
        <DashboardNavBrandLink
          component={Link}
          to={brandRoute}
          onClick={onCloseNav}
          className="dashboard-nav-brand"
        >
          <DashboardNavBrandAvatar
            variant="rounded"
            src={APP_CONFIG.brandIconSrc}
            alt="Logo Saúde e Bem-Estar"
            className="dashboard-nav-avatar"
          />
          <DashboardNavBrandTextWrap>
            <DashboardNavBrandTitle variant="h6" noWrap fontWeight={700}>
              Saúde e Bem-Estar
            </DashboardNavBrandTitle>
          </DashboardNavBrandTextWrap>
        </DashboardNavBrandLink>
      </DashboardNavToolbar>

      <DashboardNavList
        component="nav"
        aria-label="Menu principal"
        className="dashboard-nav-list"
      >
        {navItems.map((item, index) => {
          const section = getRouteMeta(item.to).key;

          return (
            <DashboardNavItemButton
              key={item.to}
              ref={index === 0 ? firstInteractiveRef : undefined}
              component={NavLink}
              to={item.to}
              data-section={section}
              aria-controls={`view-${section}`}
              onMouseEnter={() => preloadRoute(section)}
              onFocus={() => preloadRoute(section)}
              onTouchStart={() => preloadRoute(section)}
              onClick={onCloseNav}
              className="dashboard-nav-item"
            >
              <ListItemText primary={item.label} />
            </DashboardNavItemButton>
          );
        })}
      </DashboardNavList>
    </DashboardNavContent>
  );
}

export function DashboardSidebarNav({
  isMobileNav,
  navOpen,
  getRouteMeta,
  onSetNavOpen,
  restoreFocusRef,
  closeRouteKey,
}: DashboardSidebarNavProps) {
  const firstInteractiveRef = useRef<HTMLAnchorElement>(null);
  const { drawerProps, closeDrawer } = useMobileDrawerLifecycle({
    isMobileNav,
    open: navOpen,
    setOpen: onSetNavOpen,
    restoreFocusRef,
    firstInteractiveRef,
    closeDependencies: [closeRouteKey],
  });

  if (isMobileNav) {
    return (
      <MobileSidebarDrawer id="sideNav" {...drawerProps}>
        <NavContent
          getRouteMeta={getRouteMeta}
          onCloseNav={closeDrawer}
          firstInteractiveRef={firstInteractiveRef}
        />
      </MobileSidebarDrawer>
    );
  }

  return (
    <DesktopSidebarDrawer id="sideNav" open variant="permanent">
      <NavContent getRouteMeta={getRouteMeta} onCloseNav={closeDrawer} />
    </DesktopSidebarDrawer>
  );
}

