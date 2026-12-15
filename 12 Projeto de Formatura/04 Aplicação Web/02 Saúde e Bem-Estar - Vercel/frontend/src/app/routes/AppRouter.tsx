import { Suspense, lazy, useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  AdminRoute,
  NonAdminRoute,
  ProtectedRoute,
  PublicOnlyRoute,
} from "@/app/routes/RouteGuards";
import { ROUTES } from "@/shared/navigation/routes";
import { PageLoader } from "@/shared/ui/PageLoader/PageLoader";
import { useColorMode } from "@/shared/theme/AppThemeProvider";
import { loadLazyRouteComponent } from "@/app/routes/routeManifest";

const LandingPage = lazy(() => loadLazyRouteComponent("landing"));
const LoginPage = lazy(() => loadLazyRouteComponent("login"));
const RegisterPage = lazy(() => loadLazyRouteComponent("register"));
const ConfirmEmailPage = lazy(() => loadLazyRouteComponent("confirmEmail"));
const ResetPasswordPage = lazy(() => loadLazyRouteComponent("resetPassword"));
const DashboardLayoutPage = lazy(() => loadLazyRouteComponent("dashboardLayout"));
const HomePage = lazy(() => loadLazyRouteComponent("dashboardHome"));
const HabitsPage = lazy(() => loadLazyRouteComponent("dashboardHabits"));
const MealsPage = lazy(() => loadLazyRouteComponent("dashboardMeals"));
const WorkoutsPage = lazy(() => loadLazyRouteComponent("dashboardWorkouts"));
const HydrationPage = lazy(() => loadLazyRouteComponent("dashboardHydration"));
const AgendaPage = lazy(() => loadLazyRouteComponent("dashboardAgenda"));
const NotificationsPage = lazy(() => loadLazyRouteComponent("dashboardNotifications"));
const ExportPage = lazy(() => loadLazyRouteComponent("dashboardExport"));
const AccountPage = lazy(() => loadLazyRouteComponent("dashboardAccount"));
const AdminPage = lazy(() => loadLazyRouteComponent("dashboardAdmin"));
const ROUTE_FALLBACK = <PageLoader label="Carregando rota..." />;

function NotFound() {
  return <Navigate to={ROUTES.landing} replace />;
}

function ThemeRouteSync() {
  const location = useLocation();
  const { syncRouteMode } = useColorMode();

  useLayoutEffect(() => {
    syncRouteMode(location.pathname);
  }, [location.pathname, syncRouteMode]);

  return null;
}

export function AppRouter() {
  return (
    <Suspense fallback={ROUTE_FALLBACK}>
      <ThemeRouteSync />
      <Routes>
        <Route path={ROUTES.landing} element={<LandingPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>

        <Route path={ROUTES.confirmEmail} element={<ConfirmEmailPage />} />
        <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path={ROUTES.appRoot} element={<DashboardLayoutPage />}>
            <Route path="conta" element={<AccountPage />} />
            <Route element={<AdminRoute />}>
              <Route path="admin" element={<AdminPage />} />
            </Route>
            <Route element={<NonAdminRoute />}>
              <Route index element={<Navigate to={ROUTES.appHome} replace />} />
              <Route path="inicio" element={<HomePage />} />
              <Route path="habitos" element={<HabitsPage />} />
              <Route path="refeicoes" element={<MealsPage />} />
              <Route path="treinos" element={<WorkoutsPage />} />
              <Route path="hidratacao" element={<HydrationPage />} />
              <Route path="agenda" element={<AgendaPage />} />
              <Route path="notificacoes" element={<NotificationsPage />} />
              <Route path="exportar" element={<ExportPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
