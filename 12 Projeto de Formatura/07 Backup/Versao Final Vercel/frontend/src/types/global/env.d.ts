/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_BILLING_MODE?: string;
  readonly VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED?: string;
  readonly VITE_DEV_BYPASS?: string;
  readonly VITE_DEV_BYPASS_AUTH?: string;
  readonly VITE_DEV_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
