import "@testing-library/jest-dom/vitest";

function installMemoryLocalStorage() {
  if (typeof window === "undefined") return;
  if (window.localStorage && typeof window.localStorage.clear === "function") return;

  const store = new Map<string, string>();
  const memoryStorage = {
    get length() {
      return store.size;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(String(key), String(value));
    },
    removeItem(key: string) {
      store.delete(String(key));
    },
    clear() {
      store.clear();
    },
  } as Storage;

  Object.defineProperty(window, "localStorage", {
    configurable: true,
    writable: true,
    value: memoryStorage,
  });
}

function installDefaultRuntimeEnv() {
  if (typeof window === "undefined") return;

  window.__SBE_ENV__ = {
    ...(window.__SBE_ENV__ || {}),
    VITE_API_BASE_URL: window.__SBE_ENV__?.VITE_API_BASE_URL || "http://localhost:3006",
    VITE_DEV_BYPASS: window.__SBE_ENV__?.VITE_DEV_BYPASS || "false",
    VITE_DEV_BYPASS_AUTH: window.__SBE_ENV__?.VITE_DEV_BYPASS_AUTH || "false",
  };
}

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query) => ({
    media: query,
    matches: false,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  });
}

if (typeof window !== "undefined") {
  window.scrollTo = () => undefined;
}

installMemoryLocalStorage();
installDefaultRuntimeEnv();
