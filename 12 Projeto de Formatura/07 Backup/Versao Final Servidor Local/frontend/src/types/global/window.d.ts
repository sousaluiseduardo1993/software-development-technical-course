export {};

type ThemeTelemetryEntry = {
  event: string;
  ts: string;
  reason?: string;
  mode?: string;
  from?: string;
  to?: string;
  pathname?: string;
  scope?: string;
  error?: string;
};

declare global {
  interface Window {
    __SBE_ENV__?: RuntimeEnvironment;
    __MF_ENV__?: RuntimeEnvironment;
    __SBE_DIAGNOSTICS__?: unknown[];
    __SBE_THEME_TELEMETRY__?: ThemeTelemetryEntry[];
  }
}

type RuntimeEnvironment = {
      VITE_API_BASE_URL?: string;
      VITE_API_TIMEOUT_MS?: string;
      VITE_APP_NAME?: string;
      VITE_AUTH_STORAGE_KEY?: string;
      VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED?: string;
      VITE_DEV_BYPASS?: string;
      VITE_DEV_BYPASS_AUTH?: string;
      VITE_DEV_PORT?: string;
};
