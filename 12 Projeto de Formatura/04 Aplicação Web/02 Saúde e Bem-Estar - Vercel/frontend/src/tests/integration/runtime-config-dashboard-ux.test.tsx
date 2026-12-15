import { afterEach, describe, expect, it } from "vitest";
import {
  getRuntimeConfig,
  resetRuntimeConfigCache,
  RuntimeConfigError,
} from "@/services/config/runtime";

const originalEnv = typeof window !== "undefined" ? window.__SBE_ENV__ : undefined;

function setEnv(values: Record<string, string>) {
  if (typeof window === "undefined") return;
  window.__SBE_ENV__ = {
    ...(window.__SBE_ENV__ || {}),
    ...values,
  };
}

afterEach(() => {
  if (typeof window !== "undefined") {
    if (originalEnv === undefined) {
      delete window.__SBE_ENV__;
    } else {
      window.__SBE_ENV__ = { ...originalEnv };
    }
  }
  resetRuntimeConfigCache();
});

describe("runtime dashboard ui config", () => {
  it("enables mobile quick actions card by default outside production", () => {
    resetRuntimeConfigCache();
    const runtimeConfig = getRuntimeConfig();
    expect(runtimeConfig.mobileQuickActionsCardEnabled).toBe(true);
  });

  it("accepts explicit mobile quick actions enable in environment", () => {
    setEnv({
      VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED: "true",
    });
    resetRuntimeConfigCache();

    const runtimeConfig = getRuntimeConfig();

    expect(runtimeConfig.mobileQuickActionsCardEnabled).toBe(true);
  });

  it("accepts explicit disable in environment", () => {
    setEnv({
      VITE_MOBILE_QUICK_ACTIONS_CARD_ENABLED: "false",
    });
    resetRuntimeConfigCache();

    const runtimeConfig = getRuntimeConfig();
    expect(runtimeConfig.mobileQuickActionsCardEnabled).toBe(false);
  });

  it("fails fast when VITE_API_BASE_URL is missing", () => {
    setEnv({
      VITE_API_BASE_URL: "",
    });
    resetRuntimeConfigCache();

    expect(() => getRuntimeConfig()).toThrow(RuntimeConfigError);
  });
});
