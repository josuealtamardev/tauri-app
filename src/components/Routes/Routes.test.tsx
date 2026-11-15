import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";

import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";
import { loggedInState, loggedOutState, renderWithProviders } from "../../test/utils";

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
