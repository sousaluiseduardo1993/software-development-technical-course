import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEV_BYPASS_MOCK_CONTRACTS,
  listDevBypassContractHints,
} from "@/services/api/devBypassMockContracts";

const PROJECT_ROOT = process.cwd();

describe("dev bypass mock contracts", () => {
  it("keeps explicit domain contract groups", () => {
    expect(DEV_BYPASS_MOCK_CONTRACTS).toEqual(
      expect.objectContaining({
        auth: expect.any(Array),
        entities: expect.any(Array),
        notifications: expect.any(Array),
        hydration: expect.any(Array),
        account: expect.any(Array),
        admin: expect.any(Array),
        download: expect.any(Array),
      })
    );
  });

  it("exposes non-empty contract hints", () => {
    const hints = listDevBypassContractHints();
    expect(Array.isArray(hints)).toBe(true);
    expect(hints.length).toBeGreaterThanOrEqual(10);
    expect(hints.some((item) => item.includes("auth:"))).toBe(true);
    expect(hints.some((item) => item.includes("admin:"))).toBe(true);
  });

  it("routes request handling through a domain pipeline", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/services/api/devBypassMockApi.ts"),
      "utf8"
    );

    expect(source).toContain("buildDomainHandlerPipeline");
    expect(source).toContain("domain: \"auth\"");
    expect(source).toContain("domain: \"admin\"");
    expect(source).toContain("buildUnsupportedEndpointMessage");
  });

  it("enforces dev-only bypass gate via centralized env flag", () => {
    const source = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/services/config/devBypass.ts"),
      "utf8"
    );
    const contextSource = fs.readFileSync(
      path.resolve(PROJECT_ROOT, "src/services/api/devBypassMock/context.ts"),
      "utf8"
    );

    expect(source).toContain("import.meta.env.DEV");
    expect(source).toContain("VITE_DEV_BYPASS");
    expect(source).toContain("VITE_DEV_BYPASS_AUTH");
    expect(contextSource).toContain("isDevBypassEnabled");
  });
});
