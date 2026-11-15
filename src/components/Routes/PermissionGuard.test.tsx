import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";

import { PermissionGuard } from "./PermissionGuard";
import { gerenteUser, loggedInState, loggedOutState, renderWithProviders } from "../../test/utils";

const tree = (
  <Routes>
    <Route element={<PermissionGuard modulo="usuarios" />}>
      <Route path="/usuarios" element={<p>Listado de usuarios</p>} />
    </Route>
    <Route element={<PermissionGuard modulo="usuarios" action="create" />}>
      <Route path="/usuarios/nuevo" element={<p>Crear usuario</p>} />
    </Route>
    <Route element={<PermissionGuard modulo="perfiles" />}>
      <Route path="/perfiles" element={<p>Listado de perfiles</p>} />
    </Route>
    <Route path="/" element={<p>Bienvenida</p>} />
    <Route path="/signin" element={<p>Pantalla de login</p>} />
  </Routes>
);

describe("PermissionGuard", () => {
  it("deja pasar al administrador a cualquier módulo", () => {
    renderWithProviders(tree, { route: "/perfiles", preloadedState: loggedInState() });
    expect(screen.getByText("Listado de perfiles")).toBeInTheDocument();
  });

  it("deja pasar a quien tiene el permiso de ver el módulo", () => {
    renderWithProviders(tree, { route: "/usuarios", preloadedState: loggedInState({ user: gerenteUser }) });
    expect(screen.getByText("Listado de usuarios")).toBeInTheDocument();
  });

  it("manda a la bienvenida a quien no tiene permiso sobre el módulo", () => {
    renderWithProviders(tree, { route: "/perfiles", preloadedState: loggedInState({ user: gerenteUser }) });
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
    expect(screen.queryByText("Listado de perfiles")).not.toBeInTheDocument();
  });

  it("exige la acción indicada: ver el módulo no basta para crear", () => {
    renderWithProviders(tree, { route: "/usuarios/nuevo", preloadedState: loggedInState({ user: gerenteUser }) });
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
    expect(screen.queryByText("Crear usuario")).not.toBeInTheDocument();
  });

  it("manda al inicio de sesión si no hay usuario", () => {
    renderWithProviders(tree, { route: "/usuarios", preloadedState: loggedOutState() });
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });
});
