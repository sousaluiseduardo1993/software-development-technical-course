export type DashboardPreloadStrategy = "core" | "full";

type PreloadDashboardRoute = (
  routeOrSectionKey: unknown,
  options?: { immediate?: boolean }
) => Promise<void | unknown>;

type PreloadDashboardRoutes = (options?: {
  immediate?: boolean;
  strategy?: DashboardPreloadStrategy;
}) => Promise<void>;

type RoutePreloaderRegistry = {
  preloadDashboardRoute?: PreloadDashboardRoute;
  preloadDashboardRoutes?: PreloadDashboardRoutes;
};

let registeredPreloadDashboardRoute: PreloadDashboardRoute | null = null;
let registeredPreloadDashboardRoutes: PreloadDashboardRoutes | null = null;

export function registerRoutePreloaders(registry: RoutePreloaderRegistry): void {
  registeredPreloadDashboardRoute = registry.preloadDashboardRoute || null;
  registeredPreloadDashboardRoutes = registry.preloadDashboardRoutes || null;
}

export function preloadDashboardRoute(
  routeOrSectionKey: unknown,
  options: { immediate?: boolean } = {}
): Promise<void | unknown> {
  if (!registeredPreloadDashboardRoute) {
    return Promise.resolve();
  }
  return registeredPreloadDashboardRoute(routeOrSectionKey, options);
}

export function preloadDashboardRoutes(options: {
  immediate?: boolean;
  strategy?: DashboardPreloadStrategy;
} = {}): Promise<void> {
  if (!registeredPreloadDashboardRoutes) {
    return Promise.resolve();
  }
  return registeredPreloadDashboardRoutes(options);
}
