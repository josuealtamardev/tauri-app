import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import Home from "./Home";
import { gerenteUser, loggedInState, renderWithProviders } from "../../test/utils";

describe("Home (bienvenida)", () => {
  it("saluda al usuario por su nombre completo y muestra su perfil", () => {
    renderWithProviders(<Home />, { preloadedState: loggedInState() });

    expect(screen.getByRole("heading", { name: "¡Bienvenido, Josue Perez Eulogio!" })).toBeInTheDocument();
    expect(screen.getByText("Perfil: administrador")).toBeInTheDocument();
  });

  it("muestra todos los perfiles del usuario", () => {
    const user = { ...gerenteUser, perfiles: [{ id: 1, nombre: "gerente" }, { id: 2, nombre: "compras" }] };
    renderWithProviders(<Home />, { preloadedState: loggedInState({ user }) });

    expect(screen.getByText("Perfil: gerente, compras")).toBeInTheDocument();
  });
});
