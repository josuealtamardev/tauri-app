import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";

import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";
import { RoleGuard } from "./RoleGuard";
import { gerenteUser, loggedInState, loggedOutState, renderWithProviders } from "../../test/utils";

const checkingState = () => ({
  auth: { ...loggedOutState().auth!, checking: true },
});

describe("PrivateRoute", () => {
  const tree = (
    <Routes>
      <Route path="/" element={<PrivateRoute><p>Contenido privado</p></PrivateRoute>} />
      <Route path="/signin" element={<p>Pantalla de login</p>} />
    </Routes>
  );

  it("muestra el contenido con sesión iniciada", () => {
    renderWithProviders(tree, { preloadedState: loggedInState() });
    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
  });

  it("redirige a /signin sin sesión", () => {
    renderWithProviders(tree, { preloadedState: loggedOutState() });
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });

  it("muestra la carga mientras verifica la sesión", () => {
    renderWithProviders(tree, { preloadedState: checkingState() });
    expect(screen.getByText("Cargando...")).toBeInTheDocument();
    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });
});

describe("PublicRoute", () => {
  const tree = (
    <Routes>
      <Route path="/signin" element={<PublicRoute><p>Formulario de login</p></PublicRoute>} />
      <Route path="/" element={<p>Bienvenida</p>} />
    </Routes>
  );

  it("muestra el contenido sin sesión", () => {
    renderWithProviders(tree, { route: "/signin", preloadedState: loggedOutState() });
    expect(screen.getByText("Formulario de login")).toBeInTheDocument();
  });

  it("redirige a la bienvenida si ya hay sesión", () => {
    renderWithProviders(tree, { route: "/signin", preloadedState: loggedInState() });
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
  });
});

describe("RoleGuard", () => {
  const tree = (
    <Routes>
      <Route element={<RoleGuard allowedRoles={["administrador"]} />}>
        <Route path="/admin" element={<p>Zona de administrador</p>} />
      </Route>
      <Route path="/" element={<p>Bienvenida</p>} />
      <Route path="/signin" element={<p>Pantalla de login</p>} />
    </Routes>
  );

  it("deja pasar al perfil permitido (sin importar mayúsculas)", () => {
    renderWithProviders(tree, { route: "/admin", preloadedState: loggedInState() });
    expect(screen.getByText("Zona de administrador")).toBeInTheDocument();
  });

  it("manda a la bienvenida a un perfil no permitido", () => {
    renderWithProviders(tree, { route: "/admin", preloadedState: loggedInState({ user: gerenteUser }) });
    expect(screen.getByText("Bienvenida")).toBeInTheDocument();
  });

  it("manda a /signin si no hay usuario", () => {
    renderWithProviders(tree, { route: "/admin", preloadedState: loggedOutState() });
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });
});
