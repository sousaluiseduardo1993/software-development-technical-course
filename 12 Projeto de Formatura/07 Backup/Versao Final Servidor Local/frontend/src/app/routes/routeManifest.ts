import type { ComponentType } from "react";
import { registerRoutePreloaders } from "@/shared/navigation/routePreloader";

type RouteNamedExport =
  | "LandingPage"
  | "LoginPage"
  | "RegisterPage"
  | "ConfirmEmailPage"
  | "ResetPasswordPage"
  | "DashboardLayoutPage"
  | "HomePage"
  | "HabitsPage"
  | "MealsPage"
  | "WorkoutsPage"
  | "HydrationPage"
  | "AgendaPage"
  | "NotificationsPage"
  | "ExportPage"
  | "AccountPage"
  | "AdminPage";

type RouteModule = {
  default?: ComponentType<unknown>;
  LandingPage?: ComponentType<unknown>;
  LoginPage?: ComponentType<unknown>;
  RegisterPage?: ComponentType<unknown>;
  ConfirmEmailPage?: ComponentType<unknown>;
  ResetPasswordPage?: ComponentType<unknown>;
  DashboardLayoutPage?: ComponentType<unknown>;
  HomePage?: ComponentType<unknown>;
  HabitsPage?: ComponentType<unknown>;
  MealsPage?: ComponentType<unknown>;
  WorkoutsPage?: ComponentType<unknown>;
  HydrationPage?: ComponentType<unknown>;
  AgendaPage?: ComponentType<unknown>;
  NotificationsPage?: ComponentType<unknown>;
  ExportPage?: ComponentType<unknown>;
  AccountPage?: ComponentType<unknown>;
  AdminPage?: ComponentType<unknown>;
};
type RouteLoader = () => Promise<RouteModule>;
type DashboardStrategy = "core" | "full";

const ROUTE_MODULE_LOADERS = Object.freeze({
  landing: () => import("@/features/marketing/pages/LandingPage"),
  login: () => import("@/features/auth/pages/LoginPage"),
  register: () => import("@/features/auth/pages/RegisterPage"),
  confirmEmail: () => import("@/features/auth/pages/ConfirmEmailPage"),
  resetPassword: () => import("@/features/auth/pages/ResetPasswordPage"),
  dashboardLayout: () => import("@/features/dashboard-shell/pages/DashboardLayoutPage"),
  dashboardHome: () => import("@/features/dashboard-shell/pages/HomePage"),
  dashboardHabits: () => import("@/features/habits/pages/HabitsPage"),
  dashboardMeals: () => import("@/features/meals/pages/MealsPage"),
  dashboardWorkouts: () => import("@/features/workouts/pages/WorkoutsPage"),
  dashboardHydration: () => import("@/features/hydration/pages/HydrationPage"),
  dashboardAgenda: () => import("@/features/agenda/pages/AgendaPage"),
  dashboardNotifications: () => import("@/features/notifications/pages/NotificationsPage"),
  dashboardExport: () => import("@/features/exports/pages/ExportPage"),
  dashboardAccount: () => import("@/features/account/pages/AccountPage"),
  dashboardAdmin: () => import("@/features/admin/pages/AdminPage"),
} as const);

export type RouteKey = keyof typeof ROUTE_MODULE_LOADERS;
type DashboardRouteKey = Extract<RouteKey, `dashboard${string}`>;

const ROUTE_NAMED_EXPORTS: Readonly<Record<RouteKey, RouteNamedExport>> = Object.freeze({
  landing: "LandingPage",
  login: "LoginPage",
  register: "RegisterPage",
  confirmEmail: "ConfirmEmailPage",
  resetPassword: "ResetPasswordPage",
  dashboardLayout: "DashboardLayoutPage",
  dashboardHome: "HomePage",
  dashboardHabits: "HabitsPage",
  dashboardMeals: "MealsPage",
  dashboardWorkouts: "WorkoutsPage",
  dashboardHydration: "HydrationPage",
  dashboardAgenda: "AgendaPage",
  dashboardNotifications: "NotificationsPage",
  dashboardExport: "ExportPage",
  dashboardAccount: "AccountPage",
  dashboardAdmin: "AdminPage",
});

const DASHBOARD_CORE_ROUTE_KEYS: ReadonlyArray<DashboardRouteKey> = Object.freeze([
  "dashboardLayout",
  "dashboardHome",
]);

const DASHBOARD_FULL_ROUTE_KEYS: ReadonlyArray<DashboardRouteKey> = Object.freeze([
  ...DASHBOARD_CORE_ROUTE_KEYS,
  "dashboardHabits",
  "dashboardMeals",
  "dashboardWorkouts",
  "dashboardHydration",
  "dashboardAgenda",
  "dashboardNotifications",
  "dashboardExport",
  "dashboardAccount",
  "dashboardAdmin",
]);

const DASHBOARD_ROUTE_KEY_BY_LOWERCASE: Readonly<Record<string, DashboardRouteKey>> = Object.freeze(
  DASHBOARD_FULL_ROUTE_KEYS.reduce<Record<string, DashboardRouteKey>>((acc, routeKey) => {
    acc[routeKey.toLowerCase()] = routeKey;
    return acc;
  }, {})
);

const SECTION_TO_DASHBOARD_ROUTE_KEY = Object.freeze({
  home: "dashboardHome",
  habits: "dashboardHabits",
  meals: "dashboardMeals",
  workouts: "dashboardWorkouts",
  hydration: "dashboardHydration",
  agenda: "dashboardAgenda",
  notifications: "dashboardNotifications",
  export: "dashboardExport",
  account: "dashboardAccount",
  admin: "dashboardAdmin",
} as const);

type DashboardSectionKey = keyof typeof SECTION_TO_DASHBOARD_ROUTE_KEY;

const loadedRouteKeys = new Set<RouteKey>();
const loadingRoutePromises = new Map<RouteKey, Promise<RouteModule>>();

function isRouteKey(value: string): value is RouteKey {
  return Object.prototype.hasOwnProperty.call(ROUTE_MODULE_LOADERS, value);
}

function isDashboardSectionKey(value: string): value is DashboardSectionKey {
  return Object.prototype.hasOwnProperty.call(SECTION_TO_DASHBOARD_ROUTE_KEY, value);
}

function scheduleIdle(run: () => void): void {
  if (typeof window === "undefined") {
    run();
    return;
  }

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(() => run(), { timeout: 1200 });
    return;
  }

  window.setTimeout(run, 0);
}

function toDashboardRouteKey(value: unknown): DashboardRouteKey | "" {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();

  if (!normalized) return "";
  if (isDashboardSectionKey(normalized)) return SECTION_TO_DASHBOARD_ROUTE_KEY[normalized];
  return DASHBOARD_ROUTE_KEY_BY_LOWERCASE[normalized] || "";
}

function toRouteKey(value: unknown): RouteKey | "" {
  const key = String(value ?? "").trim();
  return key && isRouteKey(key) ? key : "";
}

function resolveDashboardStrategyKeys(
  strategy: DashboardStrategy = "core"
): readonly DashboardRouteKey[] {
  if (strategy === "full") return DASHBOARD_FULL_ROUTE_KEYS;
  return DASHBOARD_CORE_ROUTE_KEYS;
}

function resolveNamedExport(routeKey: RouteKey): RouteNamedExport {
  return ROUTE_NAMED_EXPORTS[routeKey];
}

export function loadRouteModule(routeKey: unknown): Promise<RouteModule> {
  const key = toRouteKey(routeKey);
  if (!key) {
    return Promise.reject(new Error("Route key is required."));
  }

  const pending = loadingRoutePromises.get(key);
  if (pending) return pending;

  const loader = ROUTE_MODULE_LOADERS[key] as RouteLoader | undefined;
  if (!loader) {
    return Promise.reject(new Error(`Unknown route key: ${key}`));
  }

  const promise = loader()
    .then((module) => {
      loadedRouteKeys.add(key);
      return module;
    })
    .finally(() => {
      loadingRoutePromises.delete(key);
    });

  loadingRoutePromises.set(key, promise);
  return promise;
}

export function loadLazyRouteComponent(
  routeKey: unknown
): Promise<{ default: ComponentType<unknown> }> {
  const key = toRouteKey(routeKey);
  if (!key) {
    return Promise.reject(new Error("Route key is required."));
  }

  return loadRouteModule(key).then((module) => {
    const exportName = resolveNamedExport(key);
    const selected = (module[exportName] || module.default) as ComponentType<unknown> | undefined;
    if (!selected) {
      throw new Error(`Route component export not found for key: ${key}`);
    }

    return {
      default: selected,
    };
  });
}

async function loadRouteKeysSequential(routeKeys: readonly RouteKey[]): Promise<void> {
  for (const routeKey of routeKeys) {
    await loadRouteModule(routeKey);
  }
}

export function preloadDashboardRoute(
  routeOrSectionKey: unknown,
  { immediate = false }: { immediate?: boolean } = {}
): Promise<void | RouteModule> {
  const routeKey = toDashboardRouteKey(routeOrSectionKey);
  if (!routeKey) return Promise.resolve();

  if (immediate) {
    return loadRouteModule(routeKey);
  }

  return new Promise((resolve) => {
    scheduleIdle(() => {
      void loadRouteModule(routeKey).finally(() => resolve());
    });
  });
}

export function preloadDashboardRoutes(
  { immediate = false, strategy = "core" }: { immediate?: boolean; strategy?: DashboardStrategy } = {}
): Promise<void> {
  const routeKeys = resolveDashboardStrategyKeys(strategy);

  if (immediate) {
    return loadRouteKeysSequential(routeKeys);
  }

  return new Promise((resolve) => {
    scheduleIdle(() => {
      void loadRouteKeysSequential(routeKeys).finally(() => resolve());
    });
  });
}

registerRoutePreloaders({
  preloadDashboardRoute,
  preloadDashboardRoutes,
});
