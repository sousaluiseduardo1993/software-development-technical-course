import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/shared/auth/AuthProvider";
import { ROUTES } from "@/shared/navigation/routes";
import { PageLoader } from "@/shared/ui/PageLoader/PageLoader";
import type { AuthUser } from "@/types/models/auth";

function isAdminUser(user: AuthUser | null | undefined): boolean {
  return String(user?.role || "").toLowerCase() === "admin";
}

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoader label="Validando sessão..." />;
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <PageLoader label="Validando sessão..." />;
  if (isAuthenticated) {
    return <Navigate to={ROUTES.appHome} replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();
  const isAdmin = isAdminUser(user);

  if (loading) return <PageLoader label="Validando sessão..." />;
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  }
  if (!isAdmin) {
    return <Navigate to={ROUTES.appHome} replace />;
  }

  return <Outlet />;
}

export function NonAdminRoute() {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();
  const isAdmin = isAdminUser(user);

  if (loading) return <PageLoader label="Validando sessão..." />;
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  }
  if (isAdmin) {
    return <Navigate to={ROUTES.appAdmin} replace />;
  }

  return <Outlet />;
}
