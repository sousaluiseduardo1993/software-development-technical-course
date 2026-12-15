import { describe, expect, it } from "vitest";
import {
  createFreshState,
  executePhaseCycle,
  resolveMaxAttempts,
} from "../../../scripts/hardening-runner.js";

describe("hardening runner core contracts", () => {
  it("starts every run with fresh pending phase state", () => {
    const phases = [
      { id: 0, name: "Audit" },
      { id: 1, name: "Quality" },
    ];

    const state = createFreshState(phases, {
      runId: "run_test_001",
      maxAttempts: 7,
      previousRunId: "run_old_999",
    });

    expect(state.runId).toBe("run_test_001");
    expect(state.previousRunId).toBe("run_old_999");
    expect(state.maxAttempts).toBe(7);
    expect(state.status).toBe("running");
    expect(state.phases).toHaveLength(2);
    for (const phase of state.phases) {
      expect(phase.status).toBe("pending");
      expect(phase.attempts).toBe(0);
      expect(phase.completedAt).toBe("");
    }
  });

  it("re-runs execute and validate after automatic correction", () => {
    const calls: string[] = [];
    let firstValidation = true;

    const result = executePhaseCycle({
      maxAttempts: 5,
      execute: () => {
        calls.push("execute");
      },
      validate: () => {
        calls.push("validate");
        if (firstValidation) {
          firstValidation = false;
          throw new Error("first validation failure");
        }
      },
      correct: () => {
        calls.push("correct");
      },
    });

    expect(result.attempts).toBe(2);
    expect(calls).toEqual(["execute", "validate", "correct", "execute", "validate"]);
  });

  it("fails hard after max attempts is exceeded", () => {
    expect(() =>
      executePhaseCycle({
        maxAttempts: 2,
        execute: () => {
          throw new Error("always fails");
        },
        validate: () => undefined,
        correct: () => undefined,
      })
    ).toThrow("Phase failed after 2 attempt(s)");
  });

  it("keeps default max attempts when env value is invalid", () => {
    expect(resolveMaxAttempts("abc")).toBe(5);
    expect(resolveMaxAttempts("0")).toBe(5);
    expect(resolveMaxAttempts("-3")).toBe(5);
    expect(resolveMaxAttempts("9")).toBe(9);
  });
});
