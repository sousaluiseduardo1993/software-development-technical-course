import { describe, expect, it } from "vitest";
import {
  readLocalStorageJson,
  readLocalStorageItem,
  removeLocalStorageItem,
  writeLocalStorageItem,
} from "@/shared/utils/safeStorage";

describe("safe storage hardening", () => {
  it("returns fallback when localStorage JSON is invalid", () => {
    writeLocalStorageItem("safe_storage_invalid_json", "{invalid-json");

    const value = readLocalStorageJson(
      "safe_storage_invalid_json",
      "fallback",
      (input: unknown) => String(input || "")
    );

    expect(value).toBe("fallback");
  });

  it("uses normalized value when payload is valid", () => {
    writeLocalStorageItem("safe_storage_valid_json", JSON.stringify({ mode: "dark" }));

    const value = readLocalStorageJson(
      "safe_storage_valid_json",
      "light",
      (input: unknown) => {
        if (typeof input !== "object" || input === null) return "light";
        const candidate = Reflect.get(input, "mode");
        return candidate === "dark" || candidate === "light" ? candidate : "light";
      }
    );

    expect(value).toBe("dark");
  });

  it("safely reads and removes plain values", () => {
    writeLocalStorageItem("safe_storage_plain", "value");
    expect(readLocalStorageItem("safe_storage_plain", "")).toBe("value");

    removeLocalStorageItem("safe_storage_plain");
    expect(readLocalStorageItem("safe_storage_plain", "fallback")).toBe("fallback");
  });
});

