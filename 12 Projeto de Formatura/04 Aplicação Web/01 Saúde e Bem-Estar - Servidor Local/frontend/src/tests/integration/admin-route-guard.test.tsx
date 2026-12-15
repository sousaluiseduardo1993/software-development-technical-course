import { describe, beforeEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AdminRoute, NonAdminRoute } from "@/app/routes/RouteGuards";

const authState = vi.hoisted(() => ({
  loading: false,
  isAuthenticated: true,
  user: { id: "1", role: "admin" },
}));

vi.mock("@/shared/auth/AuthProvider", () => ({
  useAuth: () => authState,
}));

describe("AdminRoute guard", () => {
  beforeEach(() => {
    authState.loading = false;
    authState.isAuthenticated = true;
    authState.user = { id: "1", role: "admin" };
  });

  it("permite acesso para admin", async () => {
    render(
      <MemoryRouter initialEntries={["/app/admin"]}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route path="/app/admin" element={<div>painel-admin</div>} />
          </Route>
          <Route path="/app/inicio" element={<div>home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("painel-admin")).toBeInTheDocument();
  });

  it("redireciona usuario comum para /app/inicio", async () => {
    authState.user = { id: "2", role: "user" };

    render(
      <MemoryRouter initialEntries={["/app/admin"]}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route path="/app/admin" element={<div>painel-admin</div>} />
          </Route>
          <Route path="/app/inicio" element={<div>home</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("home")).toBeInTheDocument();
  });
});

describe("NonAdminRoute guard", () => {
  beforeEach(() => {
    authState.loading = false;
    authState.isAuthenticated = true;
    authState.user = { id: "1", role: "admin" };
  });

  it("redireciona admin para /app/admin ao tentar acessar rota operacional", async () => {
    render(
      <MemoryRouter initialEntries={["/app/inicio"]}>
        <Routes>
          <Route element={<NonAdminRoute />}>
            <Route path="/app/inicio" element={<div>home</div>} />
          </Route>
          <Route path="/app/admin" element={<div>painel-admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("painel-admin")).toBeInTheDocument();
  });

  it("permite acesso de usuario comum nas rotas operacionais", async () => {
    authState.user = { id: "2", role: "user" };

    render(
      <MemoryRouter initialEntries={["/app/inicio"]}>
        <Routes>
          <Route element={<NonAdminRoute />}>
            <Route path="/app/inicio" element={<div>home</div>} />
          </Route>
          <Route path="/app/admin" element={<div>painel-admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("home")).toBeInTheDocument();
  });
});
