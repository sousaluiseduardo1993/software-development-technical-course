import { useEffect } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppThemeProvider, useColorMode } from "@/shared/theme/AppThemeProvider";

function ThemeModeHarness({ pathname }: { pathname: string }) {
  const { mode, toggleMode, syncRouteMode } = useColorMode();

  useEffect(() => {
    syncRouteMode(pathname);
  }, [pathname, syncRouteMode]);

  return (
    <div>
      <output data-testid="themeMode">{mode}</output>
      <button id="toggleThemeMode" type="button" onClick={toggleMode}>
        Toggle theme
      </button>
    </div>
  );
}

function renderThemeHarness(pathname = "/app/inicio") {
  return render(
    <AppThemeProvider>
      <ThemeModeHarness pathname={pathname} />
    </AppThemeProvider>
  );
}

describe("Theme mode reliability for dashboard routes", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(console, "info").mockImplementation(() => undefined);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("toggles deterministically between dark and light inside dashboard", async () => {
    const user = userEvent.setup();

    renderThemeHarness("/app/inicio");

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("dark");
    });

    await user.click(screen.getByRole("button", { name: /toggle theme/i }));
    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });

    await user.click(screen.getByRole("button", { name: /toggle theme/i }));
    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("dark");
    });
  });

  it("keeps public routes in light mode and restores dashboard preference", async () => {
    const user = userEvent.setup();
    const view = renderThemeHarness("/app/inicio");

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("dark");
    });

    await user.click(screen.getByRole("button", { name: /toggle theme/i }));
    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });

    view.rerender(
      <AppThemeProvider>
        <ThemeModeHarness pathname="/" />
      </AppThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });

    view.rerender(
      <AppThemeProvider>
        <ThemeModeHarness pathname="/app/habitos" />
      </AppThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });
  });

  it("keeps in-memory dashboard preference when localStorage persistence fails", async () => {
    const user = userEvent.setup();
    const originalSetItem = Storage.prototype.setItem;
    const originalGetItem = Storage.prototype.getItem;

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function mockSetItem(
      this: Storage,
      key: string,
      value: string
    ) {
      if (key === "sbe_dashboard_theme_v1" || key === "sbe_theme_v2") {
        throw new Error("storage blocked");
      }
      return originalSetItem.call(this, key, value);
    });

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(function mockGetItem(
      this: Storage,
      key: string
    ) {
      if (key === "sbe_dashboard_theme_v1" || key === "sbe_theme_v2") {
        return "";
      }
      return originalGetItem.call(this, key);
    });

    const view = renderThemeHarness("/app/inicio");

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("dark");
    });

    await user.click(screen.getByRole("button", { name: /toggle theme/i }));
    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });

    view.rerender(
      <AppThemeProvider>
        <ThemeModeHarness pathname="/" />
      </AppThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });

    view.rerender(
      <AppThemeProvider>
        <ThemeModeHarness pathname="/app/inicio" />
      </AppThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("themeMode")).toHaveTextContent("light");
    });
  });
});
