import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PublicShell } from "@/shared/ui/public/PublicShell";
import { DashboardSidebarNav } from "@/features/dashboard-shell/components/DashboardSidebarNav";

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => ({
    user: { id: "1", role: "user" },
  }),
}));

function createMatchMedia(matches: boolean) {
  return (query: string): MediaQueryList =>
    ({
      media: query,
      matches,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

function getRouteMeta(pathname: string | undefined) {
  const path = String(pathname || "");
  if (path.includes("/conta")) return { key: "account" };
  if (path.includes("/admin")) return { key: "admin" };
  return { key: "home" };
}

function PublicShellHarness() {
  return (
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route
          path="*"
          element={
            <PublicShell>
              <div>conteudo publico</div>
            </PublicShell>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

function DashboardSidebarHarness() {
  const [navOpen, setNavOpen] = useState(false);
  const [routeKey, setRouteKey] = useState("/app/inicio");
  const navToggleRef = useRef<HTMLButtonElement>(null);

  return (
    <MemoryRouter initialEntries={["/app/inicio"]}>
      <button ref={navToggleRef} onClick={() => setNavOpen(true)} type="button">
        abrir menu dashboard
      </button>
      <button onClick={() => setRouteKey("/app/conta")} type="button">
        trocar rota dashboard
      </button>
      <output data-testid="dashboard-nav-open">{navOpen ? "open" : "closed"}</output>
      <DashboardSidebarNav
        isMobileNav
        navOpen={navOpen}
        getRouteMeta={getRouteMeta}
        onSetNavOpen={setNavOpen}
        restoreFocusRef={navToggleRef}
        closeRouteKey={routeKey}
      />
    </MemoryRouter>
  );
}

describe("shared mobile drawer contract", () => {
  it("keeps PublicShell drawer behavior aligned (ARIA, focus, close on interaction)", async () => {
    window.matchMedia = createMatchMedia(true);
    const user = userEvent.setup();

    render(<PublicShellHarness />);

    const toggle = screen.getByRole("button", { name: /abrir menu/i });
    expect(toggle).toHaveAttribute("aria-controls", "publicMobileNav");
    expect(toggle).toHaveAttribute("aria-haspopup", "menu");
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await user.click(toggle);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "true"));

    const menuList = await screen.findByRole("list", { name: "Menu mobile" });
    const firstLink = within(menuList).getAllByRole("link")[0];

    if (!firstLink) {
      throw new Error("Nenhum link renderizado no menu mobile público.");
    }

    await waitFor(() => {
      expect(firstLink).toHaveFocus();
    });

    await user.click(firstLink);
    await waitFor(() => expect(toggle).toHaveAttribute("aria-expanded", "false"));
    await waitFor(() => expect(toggle).toHaveFocus());
  });

  it("keeps DashboardSidebarNav drawer behavior aligned (focus restore and close on route change)", async () => {
    const user = userEvent.setup();
    render(<DashboardSidebarHarness />);

    const toggle = screen.getByRole("button", { name: "abrir menu dashboard" });
    const routeSwap = screen.getByRole("button", { name: "trocar rota dashboard" });
    const navState = screen.getByTestId("dashboard-nav-open");

    await user.click(toggle);
    await waitFor(() => expect(navState).toHaveTextContent("open"));

    const nav = await screen.findByRole("navigation", { name: "Menu principal" });
    const firstLink = within(nav).getAllByRole("link")[0];

    if (!firstLink) {
      throw new Error("Nenhum link renderizado no menu principal do dashboard.");
    }

    await waitFor(() => {
      expect(firstLink).toHaveFocus();
    });

    await user.click(firstLink);
    await waitFor(() => expect(navState).toHaveTextContent("closed"));
    await waitFor(() => expect(toggle).toHaveFocus());

    await user.click(toggle);
    await waitFor(() => expect(navState).toHaveTextContent("open"));

    await user.click(routeSwap);
    await waitFor(() => expect(navState).toHaveTextContent("closed"));
  });
});
