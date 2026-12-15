import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, test, vi } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";

const authState = {
  loading: false,
  isAuthenticated: false
};

vi.mock("../hooks/useAuth", () => ({
  useAuth: () => authState
}));

describe("ProtectedRoute", () => {
  beforeEach(() => {
    authState.loading = false;
    authState.isAuthenticated = false;
  });

  test("redireciona para login quando usuario nao autenticado", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Privado</div>} />
          </Route>
          <Route path="/login" element={<div>Tela Login</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Tela Login")).toBeInTheDocument();
  });

  test("renderiza conteudo protegido quando autenticado", async () => {
    authState.isAuthenticated = true;

    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Privado</div>} />
          </Route>
          <Route path="/login" element={<div>Tela Login</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Privado")).toBeInTheDocument();
  });
});
