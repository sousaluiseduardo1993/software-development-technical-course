import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { CssBaseline } from "@/shared/ui/mui";
import { ThemeProvider, useColorScheme } from "@/shared/ui/mui/styles";
import { logger } from "@/services/logger";
import {
  migrateLocalStorageItem,
  readLocalStorageItem,
  writeLocalStorageItem,
} from "@/shared/utils/safeStorage";
import { appTheme } from "@/theme/createAppTheme";
import { DARK_MODE, LIGHT_MODE } from "@/theme/runtime";

const COLOR_MODE_STORAGE_KEY = "sbe_theme_v2";
const DASHBOARD_MODE_STORAGE_KEY = "sbe_dashboard_theme_v1";
const LEGACY_COLOR_MODE_STORAGE_KEY = "mf_theme_v2";
const LEGACY_DASHBOARD_MODE_STORAGE_KEY = "mf_dashboard_theme_v1";
const THEME_ROUTE_SCOPE_DASHBOARD = "dashboard";
const THEME_ROUTE_SCOPE_PUBLIC = "public";

type ThemeMode = typeof LIGHT_MODE | typeof DARK_MODE;
type ThemeRouteScope = typeof THEME_ROUTE_SCOPE_DASHBOARD | typeof THEME_ROUTE_SCOPE_PUBLIC;
type ThemeTelemetryPayload = {
  reason?: string;
  mode?: string;
  from?: string;
  to?: string;
  pathname?: string;
  scope?: string;
  error?: string;
};

type ColorModeContextValue = {
  mode: ThemeMode;
  setMode: (nextMode: ThemeMode, reason?: string) => boolean;
  setDashboardMode: (nextMode: ThemeMode, reason?: string) => boolean;
  forcePublicLightMode: (reason?: string) => boolean;
  restoreDashboardMode: (reason?: string) => ThemeMode;
  toggleMode: () => boolean;
  syncRouteMode: (pathname: string) => ThemeMode;
};

const ColorModeContext = createContext<ColorModeContextValue | null>(null);

function isValidMode(value: unknown): value is ThemeMode {
  return value === LIGHT_MODE || value === DARK_MODE;
}

function safeLocalStorageGetItem(key: string): string {
  return readLocalStorageItem(key, "");
}

function safeLocalStorageSetItem(key: string, value: string) {
  writeLocalStorageItem(key, value);
}

function readStoredDashboardMode(): ThemeMode | "" {
  migrateLocalStorageItem(DASHBOARD_MODE_STORAGE_KEY, LEGACY_DASHBOARD_MODE_STORAGE_KEY);
  const raw = safeLocalStorageGetItem(DASHBOARD_MODE_STORAGE_KEY);
  return isValidMode(raw) ? raw : "";
}

function readDashboardMode(): ThemeMode {
  return readStoredDashboardMode() || DARK_MODE;
}

function persistDashboardMode(mode: ThemeMode) {
  safeLocalStorageSetItem(DASHBOARD_MODE_STORAGE_KEY, mode);
}

function persistRuntimeMode(mode: ThemeMode) {
  migrateLocalStorageItem(COLOR_MODE_STORAGE_KEY, LEGACY_COLOR_MODE_STORAGE_KEY);
  safeLocalStorageSetItem(COLOR_MODE_STORAGE_KEY, mode);
}

function isDashboardPath(pathname: string) {
  return pathname === "/app" || pathname.startsWith("/app/");
}

function resolveThemeRouteScope(pathname: string): ThemeRouteScope {
  return isDashboardPath(String(pathname || ""))
    ? THEME_ROUTE_SCOPE_DASHBOARD
    : THEME_ROUTE_SCOPE_PUBLIC;
}

function isThemeTelemetryEnabled() {
  return import.meta.env.DEV === true;
}

function emitThemeTelemetry(eventName: string, payload: ThemeTelemetryPayload = {}) {
  if (!isThemeTelemetryEnabled() || typeof window === "undefined") return;

  const entry = {
    event: eventName,
    ts: new Date().toISOString(),
    ...payload,
  };

  const currentEntries = Array.isArray(window.__SBE_THEME_TELEMETRY__)
    ? window.__SBE_THEME_TELEMETRY__
    : [];

  const nextEntries = [...currentEntries.slice(-39), entry];
  window.__SBE_THEME_TELEMETRY__ = nextEntries;

  logger.warn(`[theme] ${eventName}`, {
    source: "theme",
    action: eventName,
    details: entry,
  });
}

function primeThemeModeForCurrentRoute(): ThemeMode {
  if (typeof window === "undefined") return LIGHT_MODE;

  const pathname = window.location?.pathname || "";
  const nextMode = isDashboardPath(pathname) ? readDashboardMode() : LIGHT_MODE;
  persistRuntimeMode(nextMode);
  return nextMode;
}

function ColorModeBridge({ children }: { children: ReactNode }) {
  const { mode, setMode, systemMode } = useColorScheme();
  const resolvedMode =
    mode === "system"
      ? (systemMode || LIGHT_MODE)
      : (mode || LIGHT_MODE);
  const modeRef = useRef<ThemeMode>(isValidMode(resolvedMode) ? resolvedMode : LIGHT_MODE);
  const dashboardModeRef = useRef<ThemeMode>(readDashboardMode());
  const routeScopeRef = useRef<ThemeRouteScope>(
    resolveThemeRouteScope(typeof window === "undefined" ? "" : window.location?.pathname || "")
  );

  useEffect(() => {
    if (!isValidMode(resolvedMode)) return;
    modeRef.current = resolvedMode;
  }, [resolvedMode]);

  const applyMode = useCallback(
    (nextMode: ThemeMode, reason = "mode_apply") => {
      const currentMode = modeRef.current;
      if (currentMode === nextMode) {
        emitThemeTelemetry("mode_already_active", { reason, mode: nextMode });
        return true;
      }

      try {
        setMode(nextMode);
        modeRef.current = nextMode;
        emitThemeTelemetry("mode_applied", { reason, from: currentMode, to: nextMode });
        return true;
      } catch (error) {
        emitThemeTelemetry("mode_apply_failed", {
          reason,
          from: currentMode,
          to: nextMode,
          error: error instanceof Error ? error.message : String(error),
        });
        return false;
      }
    },
    [setMode]
  );

  const setDashboardMode = useCallback(
    (nextMode: ThemeMode, reason = "dashboard_set_mode") => {
      dashboardModeRef.current = nextMode;
      persistDashboardMode(nextMode);
      persistRuntimeMode(nextMode);
      return applyMode(nextMode, reason);
    },
    [applyMode]
  );

  const forcePublicLightMode = useCallback(
    (reason = "public_route_mode_sync") => {
      persistRuntimeMode(LIGHT_MODE);
      return applyMode(LIGHT_MODE, reason);
    },
    [applyMode]
  );

  const restoreDashboardMode = useCallback(
    (reason = "dashboard_route_mode_sync") => {
      const persistedMode = readStoredDashboardMode();
      const preferredMode = persistedMode || dashboardModeRef.current || DARK_MODE;
      dashboardModeRef.current = preferredMode;

      persistRuntimeMode(preferredMode);
      applyMode(preferredMode, reason);
      return preferredMode;
    },
    [applyMode]
  );

  const toggleMode = useCallback(() => {
    const currentMode = modeRef.current;
    const nextMode = currentMode === LIGHT_MODE ? DARK_MODE : LIGHT_MODE;
    return setDashboardMode(nextMode, "dashboard_toggle");
  }, [setDashboardMode]);

  const syncRouteMode = useCallback(
    (pathname: string) => {
      const nextScope = resolveThemeRouteScope(pathname);
      const previousScope = routeScopeRef.current;

      if (previousScope === nextScope) {
        emitThemeTelemetry("route_scope_unchanged", {
          pathname,
          scope: nextScope,
          mode: modeRef.current,
        });
        return modeRef.current;
      }

      routeScopeRef.current = nextScope;

      emitThemeTelemetry("route_scope_changed", {
        pathname,
        from: previousScope || "unknown",
        to: nextScope,
      });

      if (nextScope === THEME_ROUTE_SCOPE_DASHBOARD) {
        return restoreDashboardMode("route_sync_dashboard");
      }

      forcePublicLightMode("route_sync_public");
      return LIGHT_MODE;
    },
    [forcePublicLightMode, restoreDashboardMode]
  );

  const value = useMemo<ColorModeContextValue>(() => {
    return {
      mode: isValidMode(resolvedMode) ? resolvedMode : LIGHT_MODE,
      setMode: setDashboardMode,
      setDashboardMode,
      forcePublicLightMode,
      restoreDashboardMode,
      toggleMode,
      syncRouteMode,
    };
  }, [
    forcePublicLightMode,
    resolvedMode,
    restoreDashboardMode,
    setDashboardMode,
    syncRouteMode,
    toggleMode,
  ]);

  return <ColorModeContext.Provider value={value}>{children}</ColorModeContext.Provider>;
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const initialMode = useMemo(() => primeThemeModeForCurrentRoute(), []);

  return (
    <ThemeProvider
      theme={appTheme}
      modeStorageKey={COLOR_MODE_STORAGE_KEY}
      defaultMode={initialMode}
      disableTransitionOnChange
      noSsr
    >
      <CssBaseline />
      <ColorModeBridge>{children}</ColorModeBridge>
    </ThemeProvider>
  );
}

export function useColorMode() {
  const context = useContext(ColorModeContext);
  if (!context) {
    throw new Error("useColorMode must be used within AppThemeProvider.");
  }
  return context;
}

export { getAppTokens } from "@/theme/runtime";
