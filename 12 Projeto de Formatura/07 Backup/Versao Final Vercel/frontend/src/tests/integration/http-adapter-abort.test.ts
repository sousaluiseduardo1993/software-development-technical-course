import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHttpAdapter } from "@/services/api/adapters/httpAdapter";

function fetchQueFalhaAoAbortar() {
  return vi.fn((_input: RequestInfo | URL, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener(
        "abort",
        () => reject(new TypeError("fetch failed after abort")),
        { once: true }
      );
    })
  );
}

describe("HTTP adapter cancellation", () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("classifica timeout mesmo quando fetch converte AbortError em TypeError", async () => {
    vi.stubGlobal("fetch", fetchQueFalhaAoAbortar());
    const adapter = createHttpAdapter({ baseUrl: "https://api.example.test", timeoutMs: 25 });
    const assertion = expect(adapter.request("/lento")).rejects.toMatchObject({
      status: 408,
      code: "TIMEOUT",
    });

    await vi.advanceTimersByTimeAsync(25);
    await assertion;
  });

  it("classifica cancelamento externo sem reportar erro de rede 500", async () => {
    vi.stubGlobal("fetch", fetchQueFalhaAoAbortar());
    const adapter = createHttpAdapter({ baseUrl: "https://api.example.test", timeoutMs: 1000 });
    const controller = new AbortController();
    const assertion = expect(
      adapter.request("/cancelado", { signal: controller.signal })
    ).rejects.toMatchObject({ status: 499, code: "ABORTED" });

    controller.abort();
    await assertion;
  });
});
