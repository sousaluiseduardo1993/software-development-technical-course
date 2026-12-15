import { describe, beforeEach, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DashboardSidebarNav } from "@/features/dashboard-shell/components/DashboardSidebarNav";
import { DashboardFooter } from "@/features/dashboard-shell/components/DashboardFooter";

const authState = vi.hoisted(() => ({
  user: { id: "1", role: "admin" },
}));

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => authState,
}));

function getRouteMeta(pathname: string | undefined) {
  const path = String(pathname || "");
  if (path.includes("/admin")) return { key: "admin" };
  if (path.includes("/conta")) return { key: "account" };
  if (path.includes("/exportar")) return { key: "export" };
  return { key: "home" };
}

function renderSidebar(initialRoute = "/app/inicio") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <DashboardSidebarNav
        isMobileNav={false}
        navOpen
        getRouteMeta={getRouteMeta}
        onSetNavOpen={() => undefined}
        restoreFocusRef={{ current: null }}
        closeRouteKey={initialRoute}
      />
    </MemoryRouter>
  );
}

function getNavHrefs() {
  const nav = screen.getByRole("navigation", { name: "Menu principal" });
  return within(nav)
    .getAllByRole("link")
    .map((link) => new URL(link.getAttribute("href") || "", "http://localhost").pathname);
}

describe("Dashboard navigation for admin profile", () => {
  beforeEach(() => {
    authState.user = { id: "1", role: "admin" };
  });

  it("exibe apenas Admin e Conta no menu principal para admin", async () => {
    const { container } = renderSidebar("/app/admin");

    expect(getNavHrefs()).toEqual(["/app/admin", "/app/conta"]);

    const brandLink = container.querySelector(".dashboard-nav-brand");
    expect(brandLink).not.toBeNull();
    expect(new URL(brandLink?.getAttribute("href") || "", "http://localhost").pathname).toBe(
      "/app/admin"
    );
  });

  it("mantem menu operacional para usuario comum", async () => {
    authState.user = { id: "2", role: "user" };
    const { container } = renderSidebar("/app/inicio");

    const hrefs = getNavHrefs();

    expect(hrefs).toContain("/app/inicio");
    expect(hrefs).toContain("/app/conta");
    expect(hrefs).not.toContain("/app/admin");

    const brandLink = container.querySelector(".dashboard-nav-brand");
    expect(brandLink).not.toBeNull();
    expect(new URL(brandLink?.getAttribute("href") || "", "http://localhost").pathname).toBe(
      "/app/inicio"
    );
  });
});

describe("Dashboard footer links", () => {
  it("oculta Exportar para admin", async () => {
    render(
      <MemoryRouter>
        <DashboardFooter isAdmin />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Conta" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Exportar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Suporte" })).toBeInTheDocument();
  });

  it("mantem Exportar para usuario comum", async () => {
    render(
      <MemoryRouter>
        <DashboardFooter isAdmin={false} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Exportar" })).toBeInTheDocument();
  });
});
