import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useMediaQuery, useTheme } from "@/shared/ui/mui";
import { DashboardDateProvider } from "@/shared/providers/DashboardDateProvider";
import { useNotify } from "@/shared/notifications/NotificationProvider";
import { preloadDashboardRoutes } from "@/shared/navigation/routePreloader";
import { ROUTES } from "@/shared/navigation/routes";
import { AppBox } from "@/shared/components";
import { useColorMode } from "@/shared/theme/AppThemeProvider";
import { useAuth } from "@/shared/auth/AuthProvider";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";
import {
  DashboardActionsProvider,
  useDashboardActions,
} from "@/shared/context/DashboardActionsContext";
import { DashboardFooter } from "@/features/dashboard-shell/components/DashboardFooter";
import { DashboardHeader } from "@/features/dashboard-shell/components/DashboardHeader";
import { DashboardQuickActionsCard } from "@/features/dashboard-shell/components/DashboardQuickActionsCard";
import { DashboardSidebarNav } from "@/features/dashboard-shell/components/DashboardSidebarNav";
import { DashboardSpeedDialActions } from "@/features/dashboard-shell/components/DashboardSpeedDialActions";
import { getRuntimeConfig } from "@/services/config/runtime";
import { getAppTokens } from "@/theme/runtime";

type DashboardSectionKey = keyof typeof DASHBOARD_COPY.layout.routeTitles;

type RouteMeta = {
  to: string;
  key: DashboardSectionKey;
  title: string;
};

const ROUTE_META: RouteMeta[] = [
  { to: ROUTES.appHome, key: "home", title: DASHBOARD_COPY.layout.routeTitles.home },
  { to: ROUTES.habits, key: "habits", title: DASHBOARD_COPY.layout.routeTitles.habits },
  { to: ROUTES.meals, key: "meals", title: DASHBOARD_COPY.layout.routeTitles.meals },
  { to: ROUTES.workouts, key: "workouts", title: DASHBOARD_COPY.layout.routeTitles.workouts },
  { to: ROUTES.hydration, key: "hydration", title: DASHBOARD_COPY.layout.routeTitles.hydration },
  { to: ROUTES.agenda, key: "agenda", title: DASHBOARD_COPY.layout.routeTitles.agenda },
  {
    to: ROUTES.notifications,
    key: "notifications",
    title: DASHBOARD_COPY.layout.routeTitles.notifications,
  },
  { to: ROUTES.export, key: "export", title: DASHBOARD_COPY.layout.routeTitles.export },
  { to: ROUTES.account, key: "account", title: DASHBOARD_COPY.layout.routeTitles.account },
  { to: ROUTES.appAdmin, key: "admin", title: DASHBOARD_COPY.layout.routeTitles.admin },
];

const QUICK_ACTIONS: Partial<Record<DashboardSectionKey, string>> = {
  habits: ROUTES.habits,
  meals: ROUTES.meals,
  workouts: ROUTES.workouts,
  agenda: ROUTES.agenda,
};

function getRouteMeta(pathname: string): RouteMeta {
  const exact = ROUTE_META.find((item) => item.to === pathname);
  if (exact) return exact;

  const startsWith = ROUTE_META.find((item) => pathname.startsWith(item.to));
  return startsWith || ROUTE_META[0]!;
}

function DashboardLayoutContent() {
  const theme = useTheme();
  const tokens = getAppTokens(theme);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useColorMode();
  const { notify } = useNotify();
  const { requestCreate, runDeleteForKey } = useDashboardActions();
  const isMobileNav = useMediaQuery(
    theme.breakpoints.down(tokens.responsive.dashboardNavDown || "md")
  );
  const runtimeConfig = useMemo(() => getRuntimeConfig(), []);

  const [navOpen, setNavOpen] = useState(false);
  const navToggleRef = useRef<HTMLButtonElement>(null);

  const routeMeta = useMemo(() => getRouteMeta(location.pathname), [location.pathname]);
  const isAdminRoute = routeMeta.key === "admin";
  const isAdmin = String(user?.role || "").toLowerCase() === "admin";
  const showMobileQuickActionsCard =
    runtimeConfig.mobileQuickActionsCardEnabled && isMobileNav && !isAdmin && !isAdminRoute;
  const userName = user?.name || DASHBOARD_COPY.common.userFallback;

  useEffect(() => {
    void preloadDashboardRoutes({ strategy: "core" }).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    document.body.classList.add("dashboard-route");
    return () => {
      document.body.classList.remove("dashboard-route");
    };
  }, []);

  useEffect(() => {
    if (!isMobileNav) {
      setNavOpen(false);
    }
  }, [isMobileNav]);

  const handleQuickAdd = useCallback((sectionKey: DashboardSectionKey) => {
    const route = QUICK_ACTIONS[sectionKey];
    if (!route) return;

    requestCreate(sectionKey);
    if (location.pathname !== route) {
      navigate(route);
    }
  }, [location.pathname, navigate, requestCreate]);

  const handleQuickDelete = useCallback(() => {
    const handled = runDeleteForKey(routeMeta.key);
    if (!handled) {
      notify("Selecione itens em Hábitos, Refeições, Treinos ou Agenda para remover.", "info");
    }
  }, [notify, routeMeta.key, runDeleteForKey]);

  const handleLogout = useCallback(async () => {
    await logout();
    navigate(ROUTES.login, { replace: true });
  }, [logout, navigate]);

  const handleToggleNav = useCallback(() => {
    if (!isMobileNav) return;
    setNavOpen((current) => !current);
  }, [isMobileNav]);

  return (
    <>
      <AppBox component="a" href="#main" className="dashboard-skip-link dashboard-focusable">
        {DASHBOARD_COPY.layout.skipToMain}
      </AppBox>

      <AppBox className="dashboard-shell">
        <DashboardSidebarNav
          isMobileNav={isMobileNav}
          navOpen={navOpen}
          getRouteMeta={getRouteMeta}
          onSetNavOpen={setNavOpen}
          restoreFocusRef={navToggleRef}
          closeRouteKey={location.pathname}
        />

        <AppBox className="dashboard-main">
          <DashboardHeader
            isMobileNav={isMobileNav}
            navOpen={navOpen}
            navToggleRef={navToggleRef}
            routeTitle={routeMeta.title}
            userName={userName}
            themeMode={mode}
            onToggleNav={handleToggleNav}
            onToggleTheme={toggleMode}
            onLogout={handleLogout}
          />

          <AppBox id="main" component="main" role="main" tabIndex={-1} className="dashboard-main-grid">
            <AppBox className="dashboard-main-content">
              <Outlet />
            </AppBox>

            {!isAdmin && !isAdminRoute ? (
              <AppBox
                component="aside"
                role="complementary"
                aria-label="Painel lateral"
                className={showMobileQuickActionsCard ? "dashboard-aside dashboard-aside--mobile" : "dashboard-aside"}
              >
                <DashboardQuickActionsCard
                  onQuickAdd={handleQuickAdd}
                  onQuickDelete={handleQuickDelete}
                  collapsibleOnTinyScreens={showMobileQuickActionsCard}
                />
              </AppBox>
            ) : null}
          </AppBox>

          <DashboardFooter isAdmin={isAdmin} />
        </AppBox>
      </AppBox>

      {!isAdmin && !isAdminRoute && !showMobileQuickActionsCard ? (
        <DashboardSpeedDialActions
          isMobileNav={isMobileNav}
          sectionKey={routeMeta.key}
          onQuickAdd={handleQuickAdd}
          onQuickDelete={handleQuickDelete}
        />
      ) : null}
    </>
  );
}

export function DashboardLayoutPage() {
  return (
    <DashboardDateProvider>
      <DashboardActionsProvider>
        <DashboardLayoutContent />
      </DashboardActionsProvider>
    </DashboardDateProvider>
  );
}
